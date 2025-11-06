<?php
// Script para actualizar automáticamente el perfil del cliente cuando se crea un pedido
// Este script debe llamarse después de crear un pedido exitosamente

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
    // Verificar si existe perfil
    $check = $conexion->query("SELECT id FROM perfiles_cliente WHERE usuario_id = $usuario_id LIMIT 1");
    
    // Calcular estadísticas del cliente
    $stats = $conexion->query("SELECT 
        COUNT(*) AS total_pedidos,
        COALESCE(SUM(total), 0) AS valor_total,
        MAX(creado_en) AS ultima_compra
    FROM pedidos 
    WHERE usuario_id = $usuario_id AND estado IN ('pagado','procesando','enviado','completado')")->fetch_assoc();
    
    // Determinar segmento
    $segmento = 'Nuevo';
    if ($stats['total_pedidos'] > 0) {
        $valor = (float)$stats['valor_total'];
        if ($valor >= 5000) {
            $segmento = 'VIP';
        } else if ($valor >= 1000) {
            $segmento = 'Regular';
        } else {
            $segmento = 'Regular';
        }
        
        // Verificar si está inactivo (sin compras en 90 días)
        if ($stats['ultima_compra']) {
            $ultima = new DateTime($stats['ultima_compra']);
            $ahora = new DateTime();
            $dias = $ahora->diff($ultima)->days;
            if ($dias > 90) {
                $segmento = 'Inactivo';
            }
        }
    }
    
    if ($check && $check->num_rows > 0) {
        // Actualizar perfil existente
        $sql = "UPDATE perfiles_cliente SET 
            valor_total_compras = ?,
            total_pedidos = ?,
            ultima_compra = ?,
            segmento = ?
        WHERE usuario_id = ?";
        $stmt = $conexion->prepare($sql);
        $stmt->bind_param('dissi', 
            $stats['valor_total'],
            $stats['total_pedidos'],
            $stats['ultima_compra'],
            $segmento,
            $usuario_id
        );
        $stmt->execute();
        $stmt->close();
    } else {
        // Crear nuevo perfil
        $sql = "INSERT INTO perfiles_cliente (usuario_id, valor_total_compras, total_pedidos, ultima_compra, segmento) 
                VALUES (?, ?, ?, ?, ?)";
        $stmt = $conexion->prepare($sql);
        $stmt->bind_param('idiss',
            $usuario_id,
            $stats['valor_total'],
            $stats['total_pedidos'],
            $stats['ultima_compra'],
            $segmento
        );
        $stmt->execute();
        $stmt->close();
    }
    
    echo json_encode(['ok' => true, 'segmento' => $segmento]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'mensaje' => $e->getMessage()]);
}
?>

