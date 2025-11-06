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
  // Obtener URL para eliminar archivo
  $res = $conexion->query("SELECT url FROM imagenes_producto WHERE id = $id LIMIT 1");
  if ($res && $row = $res->fetch_assoc()) {
    $url = $row['url'];
    // Normalizar ruta: puede venir como http://localhost/... o /Tandem_MG_final/...
    $file_path = str_replace('http://localhost', '', $url);
    $file_path = str_replace('/Tandem_MG_final', '', $file_path);
    $file_path = __DIR__ . $file_path;
    if (file_exists($file_path)) {
      @unlink($file_path);
    }
  }
  
  $stmt = $conexion->prepare('DELETE FROM imagenes_producto WHERE id=?');
  $stmt->bind_param('i', $id);
  $stmt->execute();
  echo json_encode(['ok'=>true]);
  $stmt->close();
}catch(Throwable $e){
  http_response_code(500);
  echo json_encode(['ok'=>false,'mensaje'=>$e->getMessage()]);
}
?>

