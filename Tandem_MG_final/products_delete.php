<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: POST, OPTIONS');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/conexion.php';

$id = isset($_POST['id']) ? (int)$_POST['id'] : 0;
if (!$id) { http_response_code(400); echo json_encode(['ok'=>false,'mensaje'=>'ID requerido']); exit; }

try{
  $stmt = $conexion->prepare('DELETE FROM productos WHERE id=?');
  $stmt->bind_param('i', $id);
  $ok = $stmt->execute();
  if (!$ok) { throw new Exception('No se pudo eliminar'); }
  echo json_encode(['ok'=>true]);
  $stmt->close();
}catch(Throwable $e){
  http_response_code(500);
  echo json_encode(['ok'=>false,'mensaje'=>$e->getMessage()]);
}
?>

