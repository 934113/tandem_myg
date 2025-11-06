<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/conexion.php';

$usuario_id = isset($_GET['usuario_id']) ? (int)$_GET['usuario_id'] : 0;

if ($usuario_id <= 0) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'mensaje' => 'usuario_id requerido']);
    exit;
}

try {
    // Verificar que el usuario existe y es cliente
    $stmtCheck = $conexion->prepare('SELECT id, rol FROM usuarios WHERE id = ? LIMIT 1');
    $stmtCheck->bind_param('i', $usuario_id);
    $stmtCheck->execute();
    $resCheck = $stmtCheck->get_result();
    $usuario = $resCheck ? $resCheck->fetch_assoc() : null;
    $stmtCheck->close();
    
    if (!$usuario) {
        http_response_code(404);
        echo json_encode(['ok' => false, 'mensaje' => 'Usuario no encontrado']);
        exit;
    }
    
    // Obtener pedidos del cliente
    $sql = "SELECT 
                p.id,
                p.total,
                p.estado,
                p.creado_en,
                p.actualizado_en,
                p.direccion_envio,
                p.direccion_facturacion,
                (SELECT COUNT(*) FROM items_pedido ip WHERE ip.pedido_id = p.id) AS total_items
            FROM pedidos p
            WHERE p.usuario_id = ?
            ORDER BY p.creado_en DESC
            LIMIT 100";
    
    $stmt = $conexion->prepare($sql);
    $stmt->bind_param('i', $usuario_id);
    $stmt->execute();
    $res = $stmt->get_result();
    $pedidos = [];
    
    while ($row = $res->fetch_assoc()) {
        // Decodificar direcciones JSON si existen
        if ($row['direccion_envio']) {
            $row['direccion_envio'] = json_decode($row['direccion_envio'], true);
        }
        if ($row['direccion_facturacion']) {
            $row['direccion_facturacion'] = json_decode($row['direccion_facturacion'], true);
        }
        $pedidos[] = $row;
    }
    
    $stmt->close();
    
    echo json_encode([
        'ok' => true,
        'pedidos' => $pedidos,
        'total' => count($pedidos)
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'mensaje' => $e->getMessage()]);
}
?>

