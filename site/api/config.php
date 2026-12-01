<?php
declare(strict_types=1);

// XAMPP: estes valores já funcionam com o banco hairstyle e MySQL padrão.
// Na hospedagem, copie config.local.example.php para config.local.php.
$config = [
    'db_host' => getenv('DB_HOST') ?: '127.0.0.1',
    'db_port' => getenv('DB_PORT') ?: '3306',
    'db_name' => getenv('DB_NAME') ?: 'hairstyle',
    'db_user' => getenv('DB_USER') ?: 'root',
    'db_password' => getenv('DB_PASSWORD') !== false ? getenv('DB_PASSWORD') : '',
    // URL exata da página inicial, usada apenas na recuperação de senha.
    'app_url' => getenv('APP_URL') ?: '',
    'mail_from' => getenv('MAIL_FROM') ?: '',
    'smtp_host' => getenv('SMTP_HOST') ?: '',
    'smtp_port' => getenv('SMTP_PORT') ?: '587',
    'smtp_user' => getenv('SMTP_USER') ?: '',
    'smtp_password' => getenv('SMTP_PASSWORD') ?: '',
    'smtp_encryption' => getenv('SMTP_ENCRYPTION') ?: 'tls',
    // smtp = provedor externo; mail = serviço do PHP; arquivo = testes locais.
    'mail_transport' => getenv('MAIL_TRANSPORT') ?: 'auto',
    'mail_directory' => dirname(__DIR__, 2) . '/var/emails',
];
$local = __DIR__ . '/config.local.php';
if (is_file($local)) {
    $config = array_replace($config, require $local);
}
if ($config['mail_transport'] === 'auto' && $config['smtp_host']) $config['mail_transport'] = 'smtp';

// Autoconfiguração limitada ao computador local, sem confiar no Host em produção.
$host = $_SERVER['HTTP_HOST'] ?? '';
if (in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true) && preg_match('/^(localhost|127\.0\.0\.1)(:[0-9]{1,5})?$/D', $host)) {
    if (!$config['app_url']) $config['app_url'] = 'http://' . $host . dirname(dirname($_SERVER['SCRIPT_NAME'])) . '/index.html';
    if ($config['mail_transport'] === 'auto') $config['mail_transport'] = 'arquivo';
} elseif ($config['mail_transport'] === 'auto') {
    $config['mail_transport'] = 'mail';
}
return $config;
