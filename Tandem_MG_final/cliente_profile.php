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

// Información del cliente
$sql = "SELECT 
    u.id,
    u.nombre,
    u.correo,
    u.creado_en,
    pc.telefono,
    pc.direccion,
    pc.fecha_nacimiento,
    pc.genero,
    pc.segmento,
    pc.valor_total_compras,
    pc.total_pedidos,
    pc.ultima_compra,
    pc.notas,
    pc.etiquetas,
    pc.preferencias
FROM usuarios u
LEFT JOIN perfiles_cliente pc ON u.id = pc.usuario_id
WHERE u.id = ?";

$stmt = $conexion->prepare($sql);
$stmt->bind_param('i', $usuario_id);
$stmt->execute();
$res = $stmt->get_result();
$cliente = $res ? $res->fetch_assoc() : null;
$stmt->close();

if (!$cliente) {
    http_response_code(404);
    echo json_encode(['ok' => false, 'mensaje' => 'Cliente no encontrado']);
    exit;
}

// Pedidos del cliente
$sql_pedidos = "SELECT id, total, estado, creado_en FROM pedidos WHERE usuario_id = ? ORDER BY creado_en DESC LIMIT 20";
$stmt = $conexion->prepare($sql_pedidos);
$stmt->bind_param('i', $usuario_id);
$stmt->execute();
$res = $stmt->get_result();
$pedidos = $res ? $res->fetch_all(MYSQLI_ASSOC) : [];
$stmt->close();

// Interacciones (si existe la tabla)
$interacciones = [];
$res = $conexion->query("SHOW TABLES LIKE 'interacciones_cliente'");
if ($res && $res->num_rows > 0) {
    $sql_inter = "SELECT id, tipo, titulo, descripcion, fecha_programada, fecha_realizada, resultado, creado_en 
                  FROM interacciones_cliente WHERE usuario_id = ? ORDER BY creado_en DESC LIMIT 20";
    $stmt = $conexion->prepare($sql_inter);
    $stmt->bind_param('i', $usuario_id);
    $stmt->execute();
    $res = $stmt->get_result();
    $interacciones = $res ? $res->fetch_all(MYSQLI_ASSOC) : [];
    $stmt->close();
}

echo json_encode([
    'ok' => true,
    'cliente' => $cliente,
    'pedidos' => $pedidos,
    'interacciones' => $interacciones
]);
?>

