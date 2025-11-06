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
$nombre = isset($_POST['nombre']) ? trim($_POST['nombre']) : '';
$tipo = isset($_POST['tipo']) ? trim($_POST['tipo']) : '';
$categoria_id = isset($_POST['categoria_id']) && $_POST['categoria_id'] !== '' ? (int)$_POST['categoria_id'] : null;
$precio = isset($_POST['precio']) ? (float)$_POST['precio'] : 0;
$descripcion = isset($_POST['descripcion']) ? trim($_POST['descripcion']) : null;
$orden = isset($_POST['orden']) ? (int)$_POST['orden'] : 0;
$personalizable = isset($_POST['personalizable']) && $_POST['personalizable'] == '1' ? 1 : 0;
$activo = isset($_POST['activo']) && $_POST['activo'] == '1' ? 1 : 0;

if ($nombre === '' || $tipo === '') {
    http_response_code(400);
    echo json_encode(['ok' => false, 'mensaje' => 'Nombre y tipo son requeridos']);
    exit;
}

$tipos_validos = ['dulce', 'extra', 'formato', 'papel', 'tamaño', 'marco', 'cristal', 'tipo_taza', 'impresion', 'estilo', 'tipo_arreglo'];
if (!in_array($tipo, $tipos_validos)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'mensaje' => 'Tipo inválido']);
    exit;
}

try {
    if ($id === '') {
        // Crear nuevo
        $stmt = $conexion->prepare('INSERT INTO subproductos (nombre, tipo, categoria_id, precio, descripcion, orden, personalizable, activo) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
        $stmt->bind_param('ssidsiii', $nombre, $tipo, $categoria_id, $precio, $descripcion, $orden, $personalizable, $activo);
        $ok = $stmt->execute();
        if (!$ok) throw new Exception('Error al insertar: ' . $stmt->error);
        echo json_encode(['ok' => true, 'id' => $stmt->insert_id]);
        $stmt->close();
    } else {
        // Actualizar
        $stmt = $conexion->prepare('UPDATE subproductos SET nombre=?, tipo=?, categoria_id=?, precio=?, descripcion=?, orden=?, personalizable=?, activo=? WHERE id=?');
        $stmt->bind_param('ssidsiiii', $nombre, $tipo, $categoria_id, $precio, $descripcion, $orden, $personalizable, $activo, $id);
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

