<?php
declare(strict_types=1);

try {
    require __DIR__ . '/bootstrap.php';
    require __DIR__ . '/functions.php';
    $action = $_GET['action'] ?? 'session';
    $method = $_SERVER['REQUEST_METHOD'];
    if (!is_string($action)) fail('Rota inválida.', 404);
    if ($action === 'session') {
        if ($method !== 'GET') { header('Allow: GET'); fail('Método não permitido.', 405); }
        respond(sessionData());
    }
    $actions = ['register', 'login', 'logout', 'profile', 'create-look', 'favorite', 'delete-look', 'contact', 'forgot', 'reset', 'password'];
    if (!in_array($action, $actions, true)) fail('Rota não encontrada.', 404);
    if ($method !== 'POST') { header('Allow: POST'); fail('Método não permitido.', 405); }
    if (!hash_equals($_SESSION['csrf'], $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '')) fail('Sua sessão mudou. Atualize a página e tente novamente.', 403);
    $data = body();
    switch ($action) {
        case 'register': register($data); break;
        case 'login': login($data); break;
        case 'logout':
            $_SESSION = [];
            session_regenerate_id(true);
            $_SESSION['csrf'] = bin2hex(random_bytes(32));
            respond(sessionData()); break;
        case 'profile': saveProfile($data); break;
        case 'create-look': createLook($data); break;
        case 'favorite': changeLook($data, false); break;
        case 'delete-look': changeLook($data, true); break;
        case 'contact': contact($data); break;
        case 'forgot': forgot($data); break;
        case 'reset': changePassword($data, true); break;
        case 'password': changePassword($data, false); break;
    }
} catch (Throwable $e) {
    error_log('Hairstyle API: ' . get_class($e) . ': ' . $e->getMessage());
    if (isset($config) && function_exists('respond')) {
        respond(['error' => 'Não foi possível acessar o serviço. Confira se o MySQL está iniciado, o arquivo SQL foi importado e os dados de conexão estão corretos.'], 503);
    }
    http_response_code(503);
    header('Content-Type: application/json; charset=utf-8');
    echo '{"error":"O serviço PHP não pôde ser iniciado. Confira a configuração do servidor."}';
}
