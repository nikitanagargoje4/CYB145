<?php
// Debug helper for leads connection and session issues.
// IMPORTANT: Remove this file after debugging — it exposes environment info.

header('Content-Type: application/json');

require_once __DIR__ . '/../config/leads-database.php';

session_start();

$envFile = __DIR__ . '/../.env';
$envExists = file_exists($envFile);

$envContents = $envExists ? @file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) : [];

$get = function($k) {
    $v = getenv($k);
    if ($v === false) return null;
    return $v;
};

$mask = function($s) {
    if ($s === null) return null;
    return substr($s,0,1) . str_repeat('*', max(0, strlen($s)-2)) . (strlen($s)>1?substr($s,-1):'');
};

$info = [
    'env_file_exists' => $envExists,
    'env_file_path' => $envFile,
    'env_file_lines' => count($envContents),
    'env_preview' => $envExists ? array_slice($envContents,0,20) : [],
    'leads_env' => [
        'LEADS_DB_HOST' => $get('LEADS_DB_HOST'),
        'LEADS_DB_NAME' => $get('LEADS_DB_NAME'),
        'LEADS_DB_USER' => $get('LEADS_DB_USER'),
        'LEADS_DB_PASSWORD_masked' => $mask($get('LEADS_DB_PASSWORD')),
        'LEADS_DB_PORT' => $get('LEADS_DB_PORT'),
    ],
    'session' => [
        'session_started' => session_status() === PHP_SESSION_ACTIVE,
        'session_admin_id' => isset($_SESSION['admin_id']) ? true : false,
    ],
    'connection' => null,
    'table_check' => null,
];

// Try connecting
try {
    $database = new LeadsDatabase();
    $db = $database->getConnection();
    $info['connection'] = ['ok' => true];

    // Check PDO driver and version
    $stmt = $db->query("SELECT VERSION() as v");
    $ver = $stmt->fetch(PDO::FETCH_ASSOC);
    $info['connection']['mysql_version'] = $ver['v'] ?? null;

    // Check if table exists
    $table = 'contact_submissions_v2';
    $stmt = $db->prepare("SHOW TABLES LIKE :t");
    $stmt->execute([':t' => $table]);
    $found = $stmt->fetch(PDO::FETCH_NUM);
    if ($found) {
        $countStmt = $db->query("SELECT COUNT(*) as c FROM `$table`");
        $cnt = $countStmt->fetch(PDO::FETCH_ASSOC)['c'];
        $info['table_check'] = ['exists' => true, 'count' => (int)$cnt];
    } else {
        $info['table_check'] = ['exists' => false, 'count' => 0];
    }
} catch (Exception $e) {
    $info['connection'] = ['ok' => false, 'error' => $e->getMessage()];
}

echo json_encode($info, JSON_PRETTY_PRINT);

?>
