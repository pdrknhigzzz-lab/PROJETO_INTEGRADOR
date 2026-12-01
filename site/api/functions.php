<?php
declare(strict_types=1);

const FACES = ['oval', 'redondo', 'quadrado', 'coracao', 'alongado'];
const TEXTURES = ['liso', 'ondulado', 'cacheado', 'crespo'];
const CUTS = ['curto', 'longo', 'degrade', 'repicado', 'classico'];
const STYLES = ['natural', 'franja', 'coque', 'rabo'];
const PREFS = ['Cores naturais', 'Tons fantasia', 'Baixa manutenção', 'Cabelo longo', 'Corte curto'];

function choice(array $data, string $key, array $allowed): string
{
    if (!isset($data[$key]) || !in_array($data[$key], $allowed, true)) fail('Seleção inválida: ' . $key . '.');
    return $data[$key];
}

function lengthInput(array $data): int
{
    if (!isset($data['length']) || !is_int($data['length']) || $data['length'] < 0 || $data['length'] > 2) fail('Comprimento inválido.');
    return $data['length'];
}

function hairInput($data): array
{
    if (!is_array($data)) fail('Visual inválido.');
    $color = $data['color'] ?? '';
    if (!is_string($color) || !preg_match('/^#[a-f0-9]{6}$/iD', $color)) fail('Cor inválida.');
    return [
        'cut' => choice($data, 'cut', CUTS),
        'color' => strtolower($color),
        'texture' => choice($data, 'texture', TEXTURES),
        'style' => choice($data, 'style', STYLES),
        'face' => choice($data, 'face', FACES),
        'length' => lengthInput($data),
    ];
}

function profileData(array $user): array
{
    $profile = query('SELECT * FROM perfil_capilar WHERE usuario_id = ?', [$user['id']])->fetch();
    return [
        'name' => $user['nome'], 'email' => $user['email'],
        'prefs' => $profile ? json_decode($profile['preferencias'], true) : [],
        'face' => $profile['formato_rosto'] ?? 'oval',
        'texture' => $profile['tipo_cabelo'] ?? 'ondulado',
        'length' => (int) ($profile['comprimento'] ?? 2),
    ];
}

function looksData(int $userId): array
{
    $rows = query('SELECT v.id, v.nome, v.tipo, v.favorito, v.criado_em, i.posicao, i.corte, i.cor, i.textura, i.penteado, i.formato_rosto, i.comprimento FROM visuais v JOIN visuais_itens i ON i.visual_id = v.id WHERE v.usuario_id = ? ORDER BY v.criado_em DESC, v.id DESC, i.posicao', [$userId])->fetchAll();
    $looks = [];
    foreach ($rows as $row) {
        $id = (int) $row['id'];
        if (!isset($looks[$id])) {
            $looks[$id] = ['id' => (string) $id, 'name' => $row['nome'], 'createdAt' => str_replace(' ', 'T', $row['criado_em']) . 'Z', 'favorite' => (bool) $row['favorito'], 'items' => []];
        }
        $looks[$id]['items'][] = ['cut' => $row['corte'], 'color' => $row['cor'], 'texture' => $row['textura'], 'style' => $row['penteado'], 'face' => $row['formato_rosto'], 'length' => (int) $row['comprimento']];
    }
    foreach ($looks as &$look) {
        $look['hair'] = $look['items'][0];
        if (count($look['items']) === 2) $look['pair'] = $look['items'];
        unset($look['items']);
    }
    return array_values($looks);
}

function sessionData(): array
{
    $user = currentUser();
    return [
        'csrf' => $_SESSION['csrf'],
        'user' => $user ? ['id' => (int) $user['id'], 'name' => $user['nome'], 'email' => $user['email']] : null,
        'profile' => $user ? profileData($user) : null,
        'looks' => $user ? looksData((int) $user['id']) : [],
    ];
}

function signIn(array $user): void
{
    session_regenerate_id(true);
    $_SESSION['user_id'] = (int) $user['id'];
    $_SESSION['version'] = (int) $user['versao_sessao'];
    $_SESSION['csrf'] = bin2hex(random_bytes(32));
}

function register(array $data): void
{
    throttle('register', 6, 900);
    $name = text($data, 'name', 2, 100);
    $email = email($data);
    $password = passwordInput($data);
    if ($password !== ($data['confirm'] ?? null)) fail('As senhas não coincidem.');
    $hash = password_hash($password, PASSWORD_DEFAULT);
    db()->beginTransaction();
    try {
        query('INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)', [$name, $email, $hash]);
        $id = (int) db()->lastInsertId();
        query("INSERT INTO perfil_capilar (usuario_id, preferencias) VALUES (?, '[]')", [$id]);
        db()->commit();
    } catch (Throwable $e) {
        db()->rollBack();
        if ($e instanceof PDOException && ($e->errorInfo[1] ?? 0) === 1062) fail('Este e-mail já está cadastrado.', 409);
        throw $e;
    }
    signIn(['id' => $id, 'versao_sessao' => 1]);
    respond(sessionData(), 201);
}

function login(array $data): void
{
    throttle('login', 20, 900);
    $email = email($data);
    $password = $data['password'] ?? '';
    if (!is_string($password) || strlen($password) > 1024) fail('E-mail ou senha incorretos.', 401);
    $user = query('SELECT * FROM usuarios WHERE email = ?', [$email])->fetch();
    // Hash fixo válido para reduzir diferença de tempo de contas inexistentes.
    $hash = $user['senha'] ?? '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.';
    $valid = password_verify($password, $hash);
    if ($user && $user['bloqueado_ate'] && strtotime($user['bloqueado_ate']) > time()) fail('Muitas tentativas. Aguarde 15 minutos.', 429);
    if (!$user || !$valid) {
        if ($user) query('UPDATE usuarios SET tentativas_login = IF(bloqueado_ate IS NOT NULL AND bloqueado_ate <= UTC_TIMESTAMP(), 1, LEAST(tentativas_login + 1, 10)), bloqueado_ate = IF(tentativas_login >= 10, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 15 MINUTE), NULL) WHERE id = ?', [$user['id']]);
        fail('E-mail ou senha incorretos.', 401);
    }
    if (password_needs_rehash($hash, PASSWORD_DEFAULT)) query('UPDATE usuarios SET senha = ? WHERE id = ?', [password_hash($password, PASSWORD_DEFAULT), $user['id']]);
    query('UPDATE usuarios SET tentativas_login = 0, bloqueado_ate = NULL WHERE id = ?', [$user['id']]);
    signIn($user);
    respond(sessionData());
}

function saveProfile(array $data): void
{
    $user = requireUser();
    $name = text($data, 'name', 2, 100);
    $email = email($data);
    if ($email !== $user['email']) {
        $password = $data['currentPassword'] ?? '';
        $hash = query('SELECT senha FROM usuarios WHERE id = ?', [$user['id']])->fetchColumn();
        if (!is_string($password) || !password_verify($password, $hash)) fail('Informe sua senha atual para alterar o e-mail.');
    }
    $face = choice($data, 'face', FACES);
    $texture = choice($data, 'texture', TEXTURES);
    $length = lengthInput($data);
    $prefs = $data['prefs'] ?? [];
    if (!is_array($prefs) || !array_is_list($prefs) || count($prefs) > count(PREFS)) fail('Preferências inválidas.');
    foreach ($prefs as $pref) if (!in_array($pref, PREFS, true)) fail('Preferências inválidas.');
    db()->beginTransaction();
    try {
        query('UPDATE usuarios SET nome = ?, email = ? WHERE id = ?', [$name, $email, $user['id']]);
        if ($email !== $user['email']) query('UPDATE recuperacao_senha SET usado_em = UTC_TIMESTAMP() WHERE usuario_id = ? AND usado_em IS NULL', [$user['id']]);
        query('INSERT INTO perfil_capilar (usuario_id, formato_rosto, tipo_cabelo, comprimento, preferencias) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE formato_rosto = VALUES(formato_rosto), tipo_cabelo = VALUES(tipo_cabelo), comprimento = VALUES(comprimento), preferencias = VALUES(preferencias)', [$user['id'], $face, $texture, $length, json_encode(array_values(array_unique($prefs)), JSON_UNESCAPED_UNICODE)]);
        db()->commit();
    } catch (Throwable $e) {
        db()->rollBack();
        if ($e instanceof PDOException && ($e->errorInfo[1] ?? 0) === 1062) fail('Este e-mail já está cadastrado.', 409);
        throw $e;
    }
    respond(sessionData());
}

function createLook(array $data): void
{
    $user = requireUser();
    $name = text($data, 'name', 1, 80);
    $items = $data['items'] ?? null;
    if (!is_array($items) || !array_is_list($items) || count($items) < 1 || count($items) > 2) fail('Envie um visual ou dois para comparar.');
    $items = array_map('hairInput', $items);
    db()->beginTransaction();
    try {
        query('INSERT INTO visuais (usuario_id, nome, tipo) VALUES (?, ?, ?)', [$user['id'], $name, count($items) === 2 ? 'comparacao' : 'individual']);
        $id = (int) db()->lastInsertId();
        foreach ($items as $position => $hair) {
            query('INSERT INTO visuais_itens (visual_id, posicao, corte, cor, textura, penteado, formato_rosto, comprimento) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [$id, $position, $hair['cut'], $hair['color'], $hair['texture'], $hair['style'], $hair['face'], $hair['length']]);
        }
        db()->commit();
    } catch (Throwable $e) { db()->rollBack(); throw $e; }
    respond(['looks' => looksData((int) $user['id'])], 201);
}

function changeLook(array $data, bool $delete): void
{
    $user = requireUser();
    $id = $data['id'] ?? '';
    if (!is_string($id) || !preg_match('/^[0-9]+$/D', $id) || strlen($id) > 10) fail('Visual inválido.');
    $look = query('SELECT id FROM visuais WHERE id = ? AND usuario_id = ?', [$id, $user['id']])->fetch();
    if (!$look) fail('Visual não encontrado.', 404);
    if ($delete) query('DELETE FROM visuais WHERE id = ? AND usuario_id = ?', [$id, $user['id']]);
    else {
        if (!isset($data['favorite']) || !is_bool($data['favorite'])) fail('Favorito inválido.');
        query('UPDATE visuais SET favorito = ? WHERE id = ? AND usuario_id = ?', [(int) $data['favorite'], $id, $user['id']]);
    }
    respond(['looks' => looksData((int) $user['id'])]);
}

function contact(array $data): void
{
    throttle('contact', 5, 600);
    $name = text($data, 'name', 2, 100);
    $email = email($data);
    $message = text($data, 'message', 10, 5000);
    $user = currentUser();
    query('INSERT INTO perguntas (usuario_id, nome, email, mensagem) VALUES (?, ?, ?, ?)', [$user['id'] ?? null, $name, $email, $message]);
    respond(['message' => 'Mensagem registrada com sucesso.'], 201);
}

function mailSettings(): string
{
    global $config;
    $url = $config['app_url'];
    $parts = parse_url($url);
    if (!$parts || !in_array($parts['scheme'] ?? '', ['http', 'https'], true) || empty($parts['host']) || isset($parts['fragment']) || isset($parts['user'])) fail('A recuperação de senha precisa da URL do site configurada.', 503);
    $loopback = in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true);
    if ($config['mail_transport'] === 'arquivo' && $loopback && in_array($parts['host'], ['localhost', '127.0.0.1', '::1'], true)) return 'arquivo';
    if ($config['mail_transport'] === 'smtp') {
        if (!$config['smtp_host'] || !$config['smtp_user'] || !$config['smtp_password'] || !filter_var($config['mail_from'], FILTER_VALIDATE_EMAIL) || !in_array($config['smtp_encryption'], ['tls', 'ssl'], true)) fail('Preencha o remetente e os dados SMTP para recuperar senhas.', 503);
        if ($parts['scheme'] !== 'https' && !$loopback) fail('Configure a URL HTTPS do site para recuperar senhas.', 503);
        return 'smtp';
    }
    if ($config['mail_transport'] !== 'mail' || !filter_var($config['mail_from'], FILTER_VALIDATE_EMAIL) || preg_match('/[\r\n]/', $config['mail_from']) || !function_exists('mail')) fail('O envio de recuperação de senha ainda precisa ser configurado no servidor.', 503);
    if ($parts['scheme'] !== 'https' && !$loopback) fail('Configure a URL HTTPS do site para recuperar senhas.', 503);
    return 'mail';
}

function sendRecovery(string $recipient, string $url, string $transport): bool
{
    global $config;
    $message = "Olá!\n\nPara redefinir sua senha do Hairstyle, abra o link abaixo em até 30 minutos:\n" . $url . "\n\nSe não pediu esta alteração, ignore esta mensagem.\n";
    if ($transport === 'arquivo') {
        $dir = $config['mail_directory'];
        if (!is_dir($dir) && !mkdir($dir, 0700, true)) return false;
        $file = $dir . '/' . gmdate('Ymd-His') . '-' . bin2hex(random_bytes(6)) . '.txt';
        $saved = file_put_contents($file, 'Para: ' . $recipient . "\n\n" . $message, LOCK_EX) !== false;
        if ($saved) chmod($file, 0600);
        return $saved;
    }
    if ($transport === 'smtp') {
        require_once __DIR__ . '/vendor/PHPMailer/src/Exception.php';
        require_once __DIR__ . '/vendor/PHPMailer/src/SMTP.php';
        require_once __DIR__ . '/vendor/PHPMailer/src/PHPMailer.php';
        try {
            $mail = new \PHPMailer\PHPMailer\PHPMailer(true);
            $mail->isSMTP();
            $mail->Host = $config['smtp_host'];
            $mail->Port = (int) $config['smtp_port'];
            $mail->SMTPAuth = true;
            $mail->Username = $config['smtp_user'];
            $mail->Password = $config['smtp_password'];
            $mail->SMTPSecure = $config['smtp_encryption'];
            $mail->Timeout = 10;
            $mail->CharSet = 'UTF-8';
            $mail->setFrom($config['mail_from'], 'Hairstyle');
            $mail->addAddress($recipient);
            $mail->Subject = 'Redefinir senha - Hairstyle';
            $mail->Body = $message;
            return $mail->send();
        } catch (\PHPMailer\PHPMailer\Exception $e) {
            error_log('Hairstyle: falha no transporte de recuperação por SMTP.');
            return false;
        }
    }
    return mail($recipient, 'Redefinir senha - Hairstyle', $message, ['From' => $config['mail_from'], 'Content-Type' => 'text/plain; charset=UTF-8']);
}

function forgot(array $data): void
{
    global $config;
    throttle('forgot', 5, 900);
    $email = email($data);
    $transport = mailSettings();
    $user = query('SELECT id FROM usuarios WHERE email = ?', [$email])->fetch();
    $reply = ['message' => 'Se este e-mail estiver cadastrado, você receberá as instruções de recuperação.'];
    // A indicação local não revela se a conta existe, nem expõe o token na API.
    if ($transport === 'arquivo') $reply['localDelivery'] = true;
    if (!$user) respond($reply);
    db()->beginTransaction();
    try {
        // Serializa solicitações para a mesma conta, inclusive em sessões diferentes.
        query('SELECT id FROM usuarios WHERE id = ? FOR UPDATE', [$user['id']]);
        $recent = query('SELECT id FROM recuperacao_senha WHERE usuario_id = ? AND criado_em > DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 MINUTE) LIMIT 1', [$user['id']])->fetch();
        if ($recent) { db()->commit(); respond($reply); }
        query('UPDATE recuperacao_senha SET usado_em = UTC_TIMESTAMP() WHERE usuario_id = ? AND usado_em IS NULL', [$user['id']]);
        $token = bin2hex(random_bytes(32));
        query('INSERT INTO recuperacao_senha (usuario_id, token_hash, expira_em) VALUES (?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 30 MINUTE))', [$user['id'], hash('sha256', $token)]);
        $url = $config['app_url'] . '#/redefinir?token=' . $token;
        if (!sendRecovery($email, $url, $transport)) { db()->rollBack(); fail('Não foi possível enviar a recuperação. Tente novamente mais tarde.', 503); }
        db()->commit();
    } catch (Throwable $e) { if (db()->inTransaction()) db()->rollBack(); throw $e; }
    respond($reply);
}

function changePassword(array $data, bool $reset): void
{
    throttle('password', 10, 900);
    $password = passwordInput($data);
    if ($password !== ($data['confirm'] ?? null)) fail('As senhas não coincidem.');
    $user = $reset ? null : requireUser();
    if (!$reset) {
        $current = $data['currentPassword'] ?? '';
        $hash = query('SELECT senha FROM usuarios WHERE id = ?', [$user['id']])->fetchColumn();
        if (!is_string($current) || !password_verify($current, $hash)) fail('Senha atual incorreta.');
    }
    $token = $reset ? text($data, 'token', 64, 64) : '';
    if ($reset && !preg_match('/^[a-f0-9]{64}$/iD', $token)) fail('Link inválido ou expirado.');
    $newHash = password_hash($password, PASSWORD_DEFAULT);
    db()->beginTransaction();
    try {
        if ($reset) {
            // Mesmo bloqueio usado ao emitir tokens evita corrida com nova solicitação.
            $recoveryUser = query('SELECT usuario_id FROM recuperacao_senha WHERE token_hash = ?', [hash('sha256', $token)])->fetchColumn();
            if (!$recoveryUser) { db()->rollBack(); fail('Link inválido ou expirado. Solicite outro.'); }
            query('SELECT id FROM usuarios WHERE id = ? FOR UPDATE', [$recoveryUser]);
            $recovery = query('SELECT * FROM recuperacao_senha WHERE token_hash = ? AND usado_em IS NULL AND expira_em > UTC_TIMESTAMP() FOR UPDATE', [hash('sha256', $token)])->fetch();
            if (!$recovery) { db()->rollBack(); fail('Link inválido ou expirado. Solicite outro.'); }
            $userId = (int) $recovery['usuario_id'];
        } else {
            $userId = (int) $user['id'];
        }
        query('UPDATE usuarios SET senha = ?, versao_sessao = versao_sessao + 1, tentativas_login = 0, bloqueado_ate = NULL WHERE id = ?', [$newHash, $userId]);
        query('UPDATE recuperacao_senha SET usado_em = UTC_TIMESTAMP() WHERE usuario_id = ? AND usado_em IS NULL', [$userId]);
        db()->commit();
    } catch (Throwable $e) { if (db()->inTransaction()) db()->rollBack(); throw $e; }
    if (!$reset) {
        $version = query('SELECT versao_sessao FROM usuarios WHERE id = ?', [$userId])->fetchColumn();
        signIn(['id' => $userId, 'versao_sessao' => $version]);
    } else {
        unset($_SESSION['user_id'], $_SESSION['version']);
        session_regenerate_id(true);
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    respond(sessionData() + ['message' => 'Senha alterada com sucesso.']);
}
