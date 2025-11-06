<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/conexion.php';

$estado = isset($_GET['estado']) ? trim($_GET['estado']) : '';
$usuario_id = isset($_GET['usuario_id']) ? (int)$_GET['usuario_id'] : 0;

$where = [];
$params = [];
$types = '';

if ($estado !== '') {
    $where[] = 'p.estado = ?';
    $params[] = $estado;
    $types .= 's';
}

if ($usuario_id > 0) {
    $where[] = 'p.usuario_id = ?';
    $params[] = $usuario_id;
    $types .= 'i';
}

$where_clause = !empty($where) ? 'WHERE ' . implode(' AND ', $where) : '';

$query = "SELECT 
    p.id,
    p.usuario_id,
    u.nombre AS usuario_nombre,
    u.correo AS usuario_correo,
    p.total,
    p.estado,
    p.direccion_envio,
    p.direccion_facturacion,
    p.creado_en,
    p.actualizado_en,
    (SELECT COUNT(*) FROM items_pedido ip WHERE ip.pedido_id = p.id) AS total_items
FROM pedidos p
LEFT JOIN usuarios u ON p.usuario_id = u.id
{$where_clause}
ORDER BY p.creado_en DESC
LIMIT 500";

$stmt = $conexion->prepare($query);

if (!empty($params)) {
    $stmt->bind_param($types, ...$params);
}

$stmt->execute();
$result = $stmt->get_result();
$pedidos = [];

while ($row = $result->fetch_assoc()) {
    $row['direccion_envio'] = $row['direccion_envio'] ? json_decode($row['direccion_envio'], true) : null;
    $row['direccion_facturacion'] = $row['direccion_facturacion'] ? json_decode($row['direccion_facturacion'], true) : null;
    $pedidos[] = $row;
}

$stmt->close();

echo json_encode($pedidos);
?>

