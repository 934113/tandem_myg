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

$usuario_id = isset($input['usuario_id']) ? (int)$input['usuario_id'] : 0;
$total = isset($input['total']) ? (float)$input['total'] : 0;
$items = isset($input['items']) && is_array($input['items']) ? $input['items'] : [];
$direccion_envio = isset($input['direccion_envio']) ? json_encode($input['direccion_envio']) : null;
$direccion_facturacion = isset($input['direccion_facturacion']) ? json_encode($input['direccion_facturacion']) : null;

if ($usuario_id <= 0 || $total <= 0 || empty($items)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'mensaje' => 'Datos incompletos: usuario_id, total e items son requeridos']);
    exit;
}

try {
    $conexion->begin_transaction();

    // Crear pedido
    $stmt = $conexion->prepare('INSERT INTO pedidos (usuario_id, total, estado, direccion_envio, direccion_facturacion) VALUES (?, ?, ?, ?, ?)');
    $estado = 'pendiente';
    $stmt->bind_param('idsss', $usuario_id, $total, $estado, $direccion_envio, $direccion_facturacion);
    
    if (!$stmt->execute()) {
        throw new Exception('Error al crear pedido: ' . $stmt->error);
    }
    
    $pedido_id = $stmt->insert_id;
    $stmt->close();

    // Guardar personalizaciones y items
    foreach ($items as $item) {
        $producto_id = isset($item['producto_id']) ? (int)$item['producto_id'] : 0;
        $cantidad = isset($item['cantidad']) ? (int)$item['cantidad'] : 1;
        $precio_unitario = isset($item['precio']) ? (float)$item['precio'] : 0;
        $personalizacion = isset($item['personalizacion']) ? $item['personalizacion'] : null;
        
        if ($producto_id <= 0) continue;

        // Verificar existencia del producto
        $stmt_check = $conexion->prepare('SELECT existencia FROM productos WHERE id = ?');
        $stmt_check->bind_param('i', $producto_id);
        $stmt_check->execute();
        $result_check = $stmt_check->get_result();
        
        if ($row_check = $result_check->fetch_assoc()) {
            $existencia_actual = (int)$row_check['existencia'];
            
            // Validar que haya suficiente stock
            if ($existencia_actual < $cantidad) {
                throw new Exception("No hay suficiente stock para el producto ID {$producto_id}. Disponible: {$existencia_actual}, Solicitado: {$cantidad}");
            }
            
            // Descontar existencia
            $nueva_existencia = $existencia_actual - $cantidad;
            $stmt_update = $conexion->prepare('UPDATE productos SET existencia = ? WHERE id = ?');
            $stmt_update->bind_param('ii', $nueva_existencia, $producto_id);
            
            if (!$stmt_update->execute()) {
                throw new Exception('Error al actualizar existencia: ' . $stmt_update->error);
            }
            $stmt_update->close();
        } else {
            throw new Exception("Producto ID {$producto_id} no encontrado");
        }
        
        $stmt_check->close();

        // Guardar personalización si existe
        $personalizacion_id = null;
        if ($personalizacion && !empty($personalizacion['opciones'])) {
            $datos_personalizacion = json_encode($personalizacion['opciones']);
            $ajuste_precio = isset($personalizacion['totalPrice']) ? (float)$personalizacion['totalPrice'] - $precio_unitario : 0;
            
            $stmt_pers = $conexion->prepare('INSERT INTO personalizaciones_producto (producto_id, usuario_id, datos, ajuste_precio) VALUES (?, ?, ?, ?)');
            $stmt_pers->bind_param('iisd', $producto_id, $usuario_id, $datos_personalizacion, $ajuste_precio);
            
            if ($stmt_pers->execute()) {
                $personalizacion_id = $stmt_pers->insert_id;
            }
            $stmt_pers->close();
        }

        // Insertar item del pedido
        $stmt_item = $conexion->prepare('INSERT INTO items_pedido (pedido_id, producto_id, cantidad, precio_unitario, personalizacion_id) VALUES (?, ?, ?, ?, ?)');
        $stmt_item->bind_param('iiidi', $pedido_id, $producto_id, $cantidad, $precio_unitario, $personalizacion_id);
        
        if (!$stmt_item->execute()) {
            throw new Exception('Error al insertar item: ' . $stmt_item->error);
        }
        $stmt_item->close();
    }

    $conexion->commit();
    
    // Actualizar perfil del cliente
    try {
        $update_url = "http://localhost/Tandem_MG_final/actualizar_perfil_cliente.php?usuario_id=$usuario_id";
        @file_get_contents($update_url); // Llamada asíncrona, no esperamos respuesta
    } catch (Exception $e) {
        // Ignorar errores en actualización de perfil
    }
    
    echo json_encode([
        'ok' => true,
        'pedido_id' => $pedido_id,
        'mensaje' => 'Pedido creado correctamente'
    ]);

} catch (Throwable $e) {
    $conexion->rollback();
    http_response_code(500);
    echo json_encode(['ok' => false, 'mensaje' => $e->getMessage()]);
}
?>

