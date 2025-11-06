<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/conexion.php';

$res = $conexion->query('SELECT id, nombre, identificador, padre_id FROM categorias ORDER BY nombre');
if (!$res) {
    http_response_code(500);
    echo json_encode(['error' => $conexion->error]);
    exit;
}
$rows = $res->fetch_all(MYSQLI_ASSOC);
echo json_encode($rows);
?>

