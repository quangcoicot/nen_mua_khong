<?php
// API lưu dữ liệu vào data/data.json
// GET  -> trả về trạng thái hiện tại
// POST -> {action:"login"|"logout"|"save", ...}

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$config   = file_exists(__DIR__ . '/config.php') ? require __DIR__ . '/config.php' : [];
$password = (string)($config['password'] ?? '');
$needAuth = $password !== '';

if ($needAuth) {
    session_set_cookie_params([
        'httponly' => true,
        'samesite' => 'Lax',
        'secure'   => !empty($_SERVER['HTTPS']),
    ]);
    session_start();
}
$loggedIn = !$needAuth || !empty($_SESSION['ok']);

$dir   = __DIR__ . '/data';
$file  = $dir . '/data.json';
$empty = ['items' => [], 'budget' => ''];
if (!is_dir($dir)) { mkdir($dir, 0755, true); }
if (!file_exists($file)) { file_put_contents($file, json_encode($empty), LOCK_EX); }

function out($code, $data) {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function clean_state($in) {
    $res = ['items' => [], 'budget' => ''];
    if (!is_array($in)) return $res;

    $b = $in['budget'] ?? '';
    $res['budget'] = (is_numeric($b) && $b >= 0) ? (string)$b : '';

    $items = (isset($in['items']) && is_array($in['items'])) ? array_slice($in['items'], 0, 1000) : [];
    foreach ($items as $it) {
        if (!is_array($it)) continue;
        $name  = trim((string)($it['name'] ?? ''));
        $price = $it['price'] ?? 0;
        $v     = $it['v'] ?? '';
        if ($name === '' || !is_numeric($price) || $price < 0) continue;
        if (!in_array($v, ['BUY', 'WAIT', 'THINK'], true)) continue;

        $status = $it['status'] ?? 'pending';
        if (!in_array($status, ['pending', 'bought', 'skipped'], true)) $status = 'pending';

        $link = trim((string)($it['link'] ?? ''));
        if (!preg_match('~^https?://~i', $link)) $link = '';

        $id = substr(preg_replace('/[^a-z0-9]/i', '', (string)($it['id'] ?? '')), 0, 20);
        if ($id === '') $id = uniqid();

        $res['items'][] = [
            'id'      => $id,
            'name'    => mb_substr($name, 0, 120),
            'price'   => (float)$price,
            'link'    => mb_substr($link, 0, 500),
            'purpose' => mb_substr(trim((string)($it['purpose'] ?? '')), 0, 160),
            'v'       => $v,
            't'       => (int)($it['t'] ?? round(microtime(true) * 1000)),
            'status'  => $status,
            'done'    => (int)($it['done'] ?? 0),
            'sim'     => !empty($it['sim']),
        ];
    }
    return $res;
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    if (!$loggedIn) out(401, ['authRequired' => true]);
    $data = json_decode((string)file_get_contents($file), true);
    $data = is_array($data) ? $data : $empty;
    $data['authRequired'] = $needAuth;
    out(200, $data);
}

if ($method === 'POST') {
    $raw = file_get_contents('php://input');
    if (strlen($raw) > 1024 * 1024) out(413, ['error' => 'too large']);
    $body   = json_decode($raw, true);
    $action = is_array($body) ? ($body['action'] ?? '') : '';

    if ($action === 'login') {
        if (!$needAuth) out(200, ['ok' => true]);
        if (hash_equals($password, (string)($body['password'] ?? ''))) {
            session_regenerate_id(true);
            $_SESSION['ok'] = true;
            out(200, ['ok' => true]);
        }
        sleep(1); // làm chậm việc dò mật khẩu
        out(401, ['error' => 'wrong password']);
    }

    if ($action === 'logout') {
        if ($needAuth) { $_SESSION = []; session_destroy(); }
        out(200, ['ok' => true]);
    }

    if ($action === 'save') {
        if (!$loggedIn) out(401, ['authRequired' => true]);
        $state = clean_state($body['state'] ?? null);
        if (file_put_contents($file, json_encode($state, JSON_UNESCAPED_UNICODE), LOCK_EX) === false) {
            out(500, ['error' => 'không ghi được data/data.json, kiểm tra quyền ghi thư mục data']);
        }
        out(200, ['ok' => true]);
    }

    out(400, ['error' => 'unknown action']);
}

out(405, ['error' => 'method not allowed']);
