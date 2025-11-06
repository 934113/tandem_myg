<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: POST, OPTIONS');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/conexion.php';

$input = json_decode(file_get_contents('php://input'), true);

if (!$input) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'mensaje' => 'Datos inválidos']);
    exit;
}

$pedido_id = isset($input['pedido_id']) ? (int)$input['pedido_id'] : 0;
$estado = isset($input['estado']) ? trim($input['estado']) : '';

$estados_validos = ['pendiente', 'pagado', 'procesando', 'enviado', 'completado', 'cancelado'];

if ($pedido_id <= 0) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'mensaje' => 'pedido_id requerido']);
    exit;
}

if (!in_array($estado, $estados_validos)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'mensaje' => 'Estado inválido']);
    exit;
}

try {
    $stmt = $conexion->prepare('UPDATE pedidos SET estado = ?, actualizado_en = CURRENT_TIMESTAMP WHERE id = ?');
    $stmt->bind_param('si', $estado, $pedido_id);
    
    if (!$stmt->execute()) {
        throw new Exception('Error al actualizar estado: ' . $stmt->error);
    }
    
    $stmt->close();
    
    echo json_encode([
        'ok' => true,
        'mensaje' => 'Estado actualizado correctamente'
    ]);

} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'mensaje' => $e->getMessage()]);
}
?>

