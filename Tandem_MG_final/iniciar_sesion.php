<?php

// Inicio de sesión
// Espera POST: correo, contrasena

// CORS para permitir origen distinto (p. ej., 127.0.0.1:5500)
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: POST, OPTIONS');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/conexion.php';
session_start();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["ok" => false, "mensaje" => "Método no permitido"]);
    exit;
}

$correo = isset($_POST['correo']) ? trim($_POST['correo']) : '';
$contrasena = isset($_POST['contrasena']) ? (string)$_POST['contrasena'] : '';

if ($correo === '' || $contrasena === '') {
    http_response_code(400);
    echo json_encode(["ok" => false, "mensaje" => "Faltan credenciales"]);
    exit;
}

$stmt = $conexion->prepare('SELECT id, nombre, contrasena_hash, rol, activo FROM usuarios WHERE correo = ? LIMIT 1');
if (!$stmt) {
    http_response_code(500);
    echo json_encode(["ok" => false, "mensaje" => "Error al preparar consulta"]);
    exit;
}
$stmt->bind_param('s', $correo);
$stmt->execute();
$resultado = $stmt->get_result();
$usuario = $resultado ? $resultado->fetch_assoc() : null;
$stmt->close();

if (!$usuario) {
    http_response_code(401);
    echo json_encode(["ok" => false, "mensaje" => "Credenciales incorrectas"]);
    exit;
}

if ((int)$usuario['activo'] !== 1) {
    http_response_code(403);
    echo json_encode(["ok" => false, "mensaje" => "Cuenta inactiva"]);
    exit;
}

if (!password_verify($contrasena, $usuario['contrasena_hash'])) {
    http_response_code(401);
    echo json_encode(["ok" => false, "mensaje" => "Credenciales incorrectas"]);
    exit;
}

// Autenticación exitosa: guardar datos mínimos en sesión
$_SESSION['usuario_id'] = (int)$usuario['id'];
$_SESSION['usuario_nombre'] = $usuario['nombre'];
$_SESSION['usuario_rol'] = $usuario['rol'];

echo json_encode([
    "ok" => true,
    "mensaje" => "Inicio de sesión exitoso",
    "usuario" => [
        "id" => (int)$usuario['id'],
        "nombre" => $usuario['nombre'],
        "correo" => $correo,
        "rol" => $usuario['rol']
    ]
]);
exit;

?>

