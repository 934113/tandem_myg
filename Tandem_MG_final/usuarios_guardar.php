<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: POST, OPTIONS');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/conexion.php';

$id = isset($_POST['id']) ? trim($_POST['id']) : '';
$nombre = isset($_POST['nombre']) ? trim($_POST['nombre']) : '';
$correo = isset($_POST['correo']) ? trim($_POST['correo']) : '';
$rol = isset($_POST['rol']) ? trim($_POST['rol']) : 'cliente';
$activo = isset($_POST['activo']) ? (int)$_POST['activo'] : 1;
$pass = isset($_POST['contrasena']) ? (string)$_POST['contrasena'] : '';

if ($nombre === '' || $correo === '') { http_response_code(400); echo json_encode(['ok'=>false,'mensaje'=>'Faltan campos']); exit; }

try {
  if ($id === '') {
    // Insert
    $hash = $pass !== '' ? password_hash($pass, PASSWORD_DEFAULT) : password_hash(bin2hex(random_bytes(6)), PASSWORD_DEFAULT);
    $stmt = $conexion->prepare('INSERT INTO usuarios (nombre, correo, contrasena_hash, rol, activo) VALUES (?, ?, ?, ?, ?)');
    $stmt->bind_param('ssssi', $nombre, $correo, $hash, $rol, $activo);
    $ok = $stmt->execute();
    if (!$ok) { throw new Exception('Error al insertar'); }
    echo json_encode(['ok'=>true,'id'=>$stmt->insert_id]);
    $stmt->close();
  } else {
    // Update (contraseña opcional)
    if ($pass !== '') {
      $hash = password_hash($pass, PASSWORD_DEFAULT);
      $stmt = $conexion->prepare('UPDATE usuarios SET nombre=?, correo=?, rol=?, activo=?, contrasena_hash=? WHERE id=?');
      $stmt->bind_param('sssisi', $nombre, $correo, $rol, $activo, $hash, $id);
    } else {
      $stmt = $conexion->prepare('UPDATE usuarios SET nombre=?, correo=?, rol=?, activo=? WHERE id=?');
      $stmt->bind_param('sssii', $nombre, $correo, $rol, $activo, $id);
    }
    $ok = $stmt->execute();
    if (!$ok) { throw new Exception('Error al actualizar'); }
    echo json_encode(['ok'=>true]);
    $stmt->close();
  }
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['ok'=>false,'mensaje'=>$e->getMessage()]);
}
?>

