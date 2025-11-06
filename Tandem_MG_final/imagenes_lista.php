<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/conexion.php';

$producto_id = isset($_GET['producto_id']) ? (int)$_GET['producto_id'] : 0;
if (!$producto_id) { echo json_encode([]); exit; }

$res = $conexion->query("SELECT id, url, texto_alternativo, posicion, es_principal FROM imagenes_producto WHERE producto_id = $producto_id ORDER BY es_principal DESC, posicion ASC");
$rows = $res ? $res->fetch_all(MYSQLI_ASSOC) : [];
echo json_encode($rows);
?>

