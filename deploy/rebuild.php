<?php
// Copiare in public_html/webhook/rebuild.php su cPanel
$secret = getenv('REBUILD_SECRET');
if (!$secret) {
    http_response_code(500);
    exit('REBUILD_SECRET not configured');
}

$providedSecret = $_SERVER['HTTP_X_REBUILD_SECRET'] ?? '';
if (!hash_equals($secret, $providedSecret)) {
    http_response_code(403);
    exit('Forbidden');
}

$logFile = escapeshellarg(getenv('HOME') . '/rebuild.log');
$script = escapeshellarg(getenv('HOME') . '/rebuild.sh');
shell_exec("bash {$script} >> {$logFile} 2>&1 &");

http_response_code(200);
header('Content-Type: application/json');
echo json_encode(['status' => 'rebuild queued', 'time' => date('c')]);
