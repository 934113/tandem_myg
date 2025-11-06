<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: POST, OPTIONS');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/conexion.php';

$id = isset($_POST['id']) ? trim($_POST['id']) : '';
$nombre = isset($_POST['nombre']) ? trim($_POST['nombre']) : '';
$descripcion = isset($_POST['descripcion']) ? trim($_POST['descripcion']) : '';
$precio = isset($_POST['precio']) ? (float)$_POST['precio'] : 0;
$sku = isset($_POST['codigo_sku']) ? trim($_POST['codigo_sku']) : null;
$existencia = isset($_POST['existencia']) ? (int)$_POST['existencia'] : 0;
$categoria_id = isset($_POST['categoria_id']) && $_POST['categoria_id'] !== '' ? (int)$_POST['categoria_id'] : null;

if ($nombre === '') { http_response_code(400); echo json_encode(['ok'=>false,'mensaje'=>'Nombre requerido']); exit; }

// Generar identificador único si no existe
$identificador = isset($_POST['identificador']) ? trim($_POST['identificador']) : '';
if ($identificador === '') {
    $identificador = strtolower(trim(preg_replace('/[^a-zA-Z0-9]+/', '-', $nombre)));
    $identificador = preg_replace('/^-+|-+$/', '', $identificador);
}

try{
  if ($id === '') {
    // Verificar si el identificador ya existe
    $check = $conexion->prepare('SELECT id FROM productos WHERE identificador = ? LIMIT 1');
    $check->bind_param('s', $identificador);
    $check->execute();
    if ($check->get_result()->num_rows > 0) {
        $identificador .= '-' . time();
    }
    $check->close();
    
    $stmt = $conexion->prepare('INSERT INTO productos (nombre, descripcion, precio, codigo_sku, existencia, categoria_id, identificador) VALUES (?, ?, ?, ?, ?, ?, ?)');
    $stmt->bind_param('ssdsiis', $nombre, $descripcion, $precio, $sku, $existencia, $categoria_id, $identificador);
    $ok = $stmt->execute();
    if (!$ok) throw new Exception('Error al insertar');
    echo json_encode(['ok'=>true,'id'=>$stmt->insert_id]);
    $stmt->close();
  } else {
    $stmt = $conexion->prepare('UPDATE productos SET nombre=?, descripcion=?, precio=?, codigo_sku=?, existencia=?, categoria_id=? WHERE id=?');
    $stmt->bind_param('ssdsiii', $nombre, $descripcion, $precio, $sku, $existencia, $categoria_id, $id);
    $ok = $stmt->execute();
    if (!$ok) throw new Exception('Error al actualizar');
    echo json_encode(['ok'=>true]);
    $stmt->close();
  }
}catch(Throwable $e){
  http_response_code(500);
  echo json_encode(['ok'=>false,'mensaje'=>$e->getMessage()]);
}
?>

