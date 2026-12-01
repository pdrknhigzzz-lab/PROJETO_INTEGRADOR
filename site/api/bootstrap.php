<?php
declare(strict_types=1);

ini_set('display_errors', '0');
ini_set('log_errors', '1');
date_default_timezone_set('UTC');
$config = require __DIR__ . '/config.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');

session_name('hairstyle_session');
ini_set('session.use_strict_mode', '1');
ini_set('session.use_only_cookies', '1');
session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
    'httponly' => true,
    'samesite' => 'Lax',
]);
if (!session_start()) throw new RuntimeException('Não foi possível iniciar a sessão PHP.');
if (!isset($_SESSION['csrf'])) {
    $_SESSION['csrf'] = bin2hex(random_bytes(32));
}

function respond(array $data, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
    exit;
}

function fail(string $message, int $status = 422): void
{
    respond(['error' => $message], $status);
}

function db(): PDO
{
    global $config;
    static $connection;
    if (!$connection) {
        $connection = new PDO(
            'mysql:host=' . $config['db_host'] . ';port=' . (int) $config['db_port'] . ';dbname=' . $config['db_name'] . ';charset=utf8mb4',
            $config['db_user'], $config['db_password'],
            [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_EMULATE_PREPARES => false, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]
        );
        $connection->exec("SET time_zone = '+00:00'");
    }
    return $connection;
}

function query(string $sql, array $params = []): PDOStatement
{
    $statement = db()->prepare($sql);
    $statement->execute($params);
    return $statement;
}

function body(): array
{
    if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 20000) {
        fail('O conteúdo enviado é muito grande.', 413);
    }
    if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) {
        fail('Envie os dados em JSON.', 415);
    }
    $raw = file_get_contents('php://input', false, null, 0, 20001);
    if (strlen($raw) > 20000) fail('O conteúdo enviado é muito grande.', 413);
    try {
        $value = json_decode($raw, true, 32, JSON_THROW_ON_ERROR);
    } catch (JsonException $e) {
        fail('Dados inválidos. Confira o formulário.');
    }
    if (!is_array($value) || array_is_list($value) && $value !== []) fail('Dados inválidos.');
    return $value;
}

function text(array $data, string $key, int $min, int $max): string
{
    $value = $data[$key] ?? null;
    if (!is_string($value) || !preg_match('//u', $value)) fail('Campo inválido: ' . $key . '.');
    $value = trim($value);
    $length = preg_match_all('/./us', $value);
    if ($length < $min || $length > $max) fail('Confira o campo ' . $key . ' (' . $min . ' a ' . $max . ' caracteres).');
    return $value;
}

function email(array $data): string
{
    $email = strtolower(text($data, 'email', 3, 150));
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail('Informe um e-mail válido.');
    return $email;
}

function passwordInput(array $data, string $key = 'password'): string
{
    $value = $data[$key] ?? null;
    if (!is_string($value) || !preg_match('//u', $value) || preg_match_all('/./us', $value) < 8 || strlen($value) > 72 || str_contains($value, "\0")) {
        fail('A senha deve ter pelo menos 8 caracteres e até 72 bytes (acentos podem ocupar mais de um byte).');
    }
    return $value;
}

function currentUser(): ?array
{
    if (!isset($_SESSION['user_id'])) return null;
    $user = query('SELECT id, nome, email, versao_sessao FROM usuarios WHERE id = ?', [$_SESSION['user_id']])->fetch();
    if (!$user || (int) $user['versao_sessao'] !== ($_SESSION['version'] ?? 0)) {
        unset($_SESSION['user_id'], $_SESSION['version']);
        return null;
    }
    return $user;
}

function requireUser(): array
{
    $user = currentUser();
    if (!$user) fail('Entre na sua conta para continuar.', 401);
    return $user;
}

// Limites por sessão complementam o bloqueio de login persistido no usuário.
function throttle(string $key, int $limit, int $seconds): void
{
    $now = time();
    $attempts = array_filter($_SESSION['limits'][$key] ?? [], static fn ($at) => $at > $now - $seconds);
    if (count($attempts) >= $limit) fail('Muitas tentativas. Aguarde alguns minutos e tente novamente.', 429);
    $attempts[] = $now;
    $_SESSION['limits'][$key] = array_values($attempts);
}
