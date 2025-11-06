<?php

// Registro de usuario
// Espera POST: nombre, correo, contrasena, telefono, direccion

// CORS para permitir origen distinto (p. ej., 127.0.0.1:5500)
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: POST, OPTIONS');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/conexion.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["ok" => false, "mensaje" => "Método no permitido"]);
    exit;
}

$nombre = isset($_POST['nombre']) ? trim($_POST['nombre']) : '';
$correo = isset($_POST['correo']) ? trim($_POST['correo']) : '';
$contrasena = isset($_POST['contrasena']) ? (string)$_POST['contrasena'] : '';
$telefono = isset($_POST['telefono']) ? trim($_POST['telefono']) : '';
$direccion = isset($_POST['direccion']) ? trim($_POST['direccion']) : '';

if ($nombre === '' || $correo === '' || $contrasena === '') {
    http_response_code(400);
    echo json_encode(["ok" => false, "mensaje" => "Faltan campos obligatorios"]);
    exit;
}

if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(["ok" => false, "mensaje" => "Correo inválido"]);
    exit;
}

// Verificar si el correo ya existe
$stmt = $conexion->prepare('SELECT id FROM usuarios WHERE correo = ? LIMIT 1');
if (!$stmt) {
    http_response_code(500);
    echo json_encode(["ok" => false, "mensaje" => "Error al preparar consulta"]);
    exit;
}
$stmt->bind_param('s', $correo);
$stmt->execute();
$stmt->store_result();
if ($stmt->num_rows > 0) {
    $stmt->close();
    http_response_code(409);
    echo json_encode(["ok" => false, "mensaje" => "El correo ya está registrado"]);
    exit;
}
$stmt->close();

// Insertar usuario con contraseña hasheada
$hash = password_hash($contrasena, PASSWORD_DEFAULT);

$stmt = $conexion->prepare('INSERT INTO usuarios (nombre, correo, contrasena_hash) VALUES (?, ?, ?)');
if (!$stmt) {
    http_response_code(500);
    echo json_encode(["ok" => false, "mensaje" => "Error al preparar inserción"]);
    exit;
}
$stmt->bind_param('sss', $nombre, $correo, $hash);
$ok = $stmt->execute();
if (!$ok) {
    http_response_code(500);
    echo json_encode(["ok" => false, "mensaje" => "Error al registrar usuario"]);
    $stmt->close();
    exit;
}

$nuevoId = $stmt->insert_id;
$stmt->close();

// Crear perfil de cliente con teléfono y dirección
if ($nuevoId > 0) {
    // Verificar si la tabla perfiles_cliente existe
    $checkTable = $conexion->query("SHOW TABLES LIKE 'perfiles_cliente'");
    if ($checkTable && $checkTable->num_rows > 0) {
        // Insertar o actualizar perfil de cliente
        $stmtPerfil = $conexion->prepare('INSERT INTO perfiles_cliente (usuario_id, telefono, direccion) VALUES (?, ?, ?) 
                                          ON DUPLICATE KEY UPDATE telefono = ?, direccion = ?');
        if ($stmtPerfil) {
            $stmtPerfil->bind_param('issss', $nuevoId, $telefono, $direccion, $telefono, $direccion);
            $stmtPerfil->execute();
            $stmtPerfil->close();
        }
    }
}

echo json_encode(["ok" => true, "mensaje" => "Usuario registrado", "id" => $nuevoId]);
exit;

?>

