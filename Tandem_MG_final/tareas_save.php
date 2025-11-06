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

$id = isset($_POST['id']) ? trim($_POST['id']) : '';
$titulo = isset($_POST['titulo']) ? trim($_POST['titulo']) : '';
$descripcion = isset($_POST['descripcion']) ? trim($_POST['descripcion']) : null;
$usuario_id = isset($_POST['usuario_id']) && $_POST['usuario_id'] !== '' ? (int)$_POST['usuario_id'] : null;
$pedido_id = isset($_POST['pedido_id']) && $_POST['pedido_id'] !== '' ? (int)$_POST['pedido_id'] : null;
$prioridad = isset($_POST['prioridad']) ? trim($_POST['prioridad']) : 'media';
$estado = isset($_POST['estado']) ? trim($_POST['estado']) : 'pendiente';
$fecha_limite = isset($_POST['fecha_limite']) && $_POST['fecha_limite'] !== '' ? $_POST['fecha_limite'] : null;

if ($titulo === '') {
    http_response_code(400);
    echo json_encode(['ok' => false, 'mensaje' => 'Título requerido']);
    exit;
}

$prioridades_validas = ['baja', 'media', 'alta', 'urgente'];
$estados_validos = ['pendiente', 'en_proceso', 'completada', 'cancelada'];

if (!in_array($prioridad, $prioridades_validas) || !in_array($estado, $estados_validos)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'mensaje' => 'Prioridad o estado inválido']);
    exit;
}

try {
    // Obtener usuario actual (admin)
    session_start();
    $asignado_a = isset($_SESSION['user_id']) ? (int)$_SESSION['user_id'] : null;
    
    if ($id === '') {
        // Crear nueva
        $sql = 'INSERT INTO tareas (titulo, descripcion, usuario_id, pedido_id, prioridad, estado, fecha_limite, asignado_a) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
        $stmt = $conexion->prepare($sql);
        $stmt->bind_param('ssiisssi', $titulo, $descripcion, $usuario_id, $pedido_id, $prioridad, $estado, $fecha_limite, $asignado_a);
        $ok = $stmt->execute();
        if (!$ok) throw new Exception('Error al insertar: ' . $stmt->error);
        echo json_encode(['ok' => true, 'id' => $stmt->insert_id]);
        $stmt->close();
    } else {
        // Actualizar
        $fecha_completada = null;
        if ($estado === 'completada') {
            $fecha_completada = date('Y-m-d H:i:s');
        }
        $sql = 'UPDATE tareas SET titulo=?, descripcion=?, usuario_id=?, pedido_id=?, prioridad=?, estado=?, fecha_limite=?, fecha_completada=? WHERE id=?';
        $stmt = $conexion->prepare($sql);
        $stmt->bind_param('ssiissssi', $titulo, $descripcion, $usuario_id, $pedido_id, $prioridad, $estado, $fecha_limite, $fecha_completada, $id);
        $ok = $stmt->execute();
        if (!$ok) throw new Exception('Error al actualizar: ' . $stmt->error);
        echo json_encode(['ok' => true]);
        $stmt->close();
    }
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'mensaje' => $e->getMessage()]);
}
?>

