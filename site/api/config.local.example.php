<?php
// Renomeie uma cópia para config.local.php. Nunca envie credenciais ao Git.
return [
    'db_host' => '127.0.0.1',
    'db_port' => '3306',
    'db_name' => 'hairstyle',
    'db_user' => 'root',
    'db_password' => '',
    // Exemplo XAMPP abrindo o index.html da raiz:
    'app_url' => 'http://localhost/hairstyle/index.html',
    // Para testar sem serviço de e-mail, apenas no localhost:
    // 'mail_transport' => 'arquivo',
    // InfinityFree: preencha os dados de um provedor SMTP externo.
    // 'mail_transport' => 'smtp',
    // 'smtp_host' => 'HOST_DO_PROVEDOR',
    // 'smtp_port' => '587',
    // 'smtp_encryption' => 'tls',
    // 'smtp_user' => 'USUARIO_DO_PROVEDOR',
    // 'smtp_password' => 'SENHA_DO_PROVEDOR',
    // Remetente autorizado pelo provedor:
    // 'mail_from' => 'contato@seu-dominio.com',
];
