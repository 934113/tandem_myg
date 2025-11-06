<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/conexion.php';

$pedido_id = isset($_GET['pedido_id']) ? (int)$_GET['pedido_id'] : 0;

if ($pedido_id <= 0) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'mensaje' => 'pedido_id requerido']);
    exit;
}

$query = "SELECT 
    ip.id,
    ip.pedido_id,
    ip.producto_id,
    p.nombre AS producto_nombre,
    ip.cantidad,
    ip.precio_unitario,
    ip.personalizacion_id,
    per.datos AS personalizacion_datos
FROM items_pedido ip
LEFT JOIN productos p ON ip.producto_id = p.id
LEFT JOIN personalizaciones_producto per ON ip.personalizacion_id = per.id
WHERE ip.pedido_id = ?
ORDER BY ip.id";

$stmt = $conexion->prepare($query);
$stmt->bind_param('i', $pedido_id);
$stmt->execute();
$result = $stmt->get_result();
$items = [];

while ($row = $result->fetch_assoc()) {
    $row['personalizacion_datos'] = $row['personalizacion_datos'] ? json_decode($row['personalizacion_datos'], true) : null;
    $items[] = $row;
}

$stmt->close();

echo json_encode($items);
?>

