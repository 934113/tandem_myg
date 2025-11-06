<?php
// Endpoint para actualizar perfil del cliente (teléfono y dirección)
// Usado por el administrador para editar información del cliente

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: POST, OPTIONS');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/conexion.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'mensaje' => 'Método no permitido']);
    exit;
}

$usuario_id = isset($_POST['usuario_id']) ? (int)$_POST['usuario_id'] : 0;
$telefono = isset($_POST['telefono']) ? trim($_POST['telefono']) : '';
$direccion = isset($_POST['direccion']) ? trim($_POST['direccion']) : '';

if ($usuario_id <= 0) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'mensaje' => 'usuario_id requerido']);
    exit;
}

try {
    // Verificar que el usuario existe
    $stmt = $conexion->prepare('SELECT id FROM usuarios WHERE id = ? LIMIT 1');
    if (!$stmt) {
        http_response_code(500);
        echo json_encode(['ok' => false, 'mensaje' => 'Error al preparar consulta']);
        exit;
    }
    $stmt->bind_param('i', $usuario_id);
    $stmt->execute();
    $res = $stmt->get_result();
    $usuario = $res ? $res->fetch_assoc() : null;
    $stmt->close();
    
    if (!$usuario) {
        http_response_code(404);
        echo json_encode(['ok' => false, 'mensaje' => 'Usuario no encontrado']);
        exit;
    }
    
    // Verificar si la tabla perfiles_cliente existe
    $checkTable = $conexion->query("SHOW TABLES LIKE 'perfiles_cliente'");
    if (!$checkTable || $checkTable->num_rows == 0) {
        http_response_code(500);
        echo json_encode(['ok' => false, 'mensaje' => 'La tabla perfiles_cliente no existe']);
        exit;
    }
    
    // Verificar si existe perfil
    $stmtCheck = $conexion->prepare('SELECT id FROM perfiles_cliente WHERE usuario_id = ? LIMIT 1');
    $stmtCheck->bind_param('i', $usuario_id);
    $stmtCheck->execute();
    $resCheck = $stmtCheck->get_result();
    $perfilExiste = $resCheck && $resCheck->num_rows > 0;
    $stmtCheck->close();
    
    if ($perfilExiste) {
        // Actualizar perfil existente
        $sql = "UPDATE perfiles_cliente SET 
                telefono = ?,
                direccion = ?
                WHERE usuario_id = ?";
        $stmt = $conexion->prepare($sql);
        if (!$stmt) {
            http_response_code(500);
            echo json_encode(['ok' => false, 'mensaje' => 'Error al preparar actualización']);
            exit;
        }
        $stmt->bind_param('ssi', $telefono, $direccion, $usuario_id);
        $stmt->execute();
        $stmt->close();
    } else {
        // Crear nuevo perfil
        $sql = "INSERT INTO perfiles_cliente (usuario_id, telefono, direccion) 
                VALUES (?, ?, ?)";
        $stmt = $conexion->prepare($sql);
        if (!$stmt) {
            http_response_code(500);
            echo json_encode(['ok' => false, 'mensaje' => 'Error al preparar inserción']);
            exit;
        }
        $stmt->bind_param('iss', $usuario_id, $telefono, $direccion);
        $stmt->execute();
        $stmt->close();
    }
    
    echo json_encode(['ok' => true, 'mensaje' => 'Perfil actualizado correctamente']);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'mensaje' => $e->getMessage()]);
}
?>

