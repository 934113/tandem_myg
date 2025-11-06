<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: POST, OPTIONS');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/conexion.php';

$id = isset($_POST['id']) ? (int)$_POST['id'] : 0;
if (!$id) { http_response_code(400); echo json_encode(['ok'=>false]); exit; }

try{
  // Obtener producto_id
  $res = $conexion->query("SELECT producto_id FROM imagenes_producto WHERE id = $id LIMIT 1");
  if (!$res || !($row = $res->fetch_assoc())) {
    throw new Exception('Imagen no encontrada');
  }
  $producto_id = $row['producto_id'];
  
  // Quitar principal de todas las imágenes del producto
  $conexion->query("UPDATE imagenes_producto SET es_principal = 0 WHERE producto_id = $producto_id");
  
  // Marcar esta como principal
  $stmt = $conexion->prepare('UPDATE imagenes_producto SET es_principal = 1 WHERE id=?');
  $stmt->bind_param('i', $id);
  $stmt->execute();
  echo json_encode(['ok'=>true]);
  $stmt->close();
}catch(Throwable $e){
  http_response_code(500);
  echo json_encode(['ok'=>false,'mensaje'=>$e->getMessage()]);
}
?>

