<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/conexion.php';

$rol = isset($_GET['rol']) ? trim($_GET['rol']) : '';
$activo = isset($_GET['activo']) ? trim($_GET['activo']) : '';

$sql = 'SELECT id, nombre, correo, rol, activo, creado_en FROM usuarios';
$params = [];
$types = '';
$where = [];
if ($rol !== '') { $where[] = 'rol = ?'; $params[] = $rol; $types .= 's'; }
if ($activo !== '') { $where[] = 'activo = ?'; $params[] = (int)$activo; $types .= 'i'; }
if ($where) { $sql .= ' WHERE ' . implode(' AND ', $where); }
$sql .= ' ORDER BY creado_en DESC LIMIT 500';

if ($params) {
  $stmt = $conexion->prepare($sql);
  if (!$stmt) { http_response_code(500); echo json_encode([]); exit; }
  $stmt->bind_param($types, ...$params);
  $stmt->execute();
  $res = $stmt->get_result();
  $rows = $res ? $res->fetch_all(MYSQLI_ASSOC) : [];
  $stmt->close();
  echo json_encode($rows);
} else {
  $res = $conexion->query($sql);
  $rows = $res ? $res->fetch_all(MYSQLI_ASSOC) : [];
  echo json_encode($rows);
}
?>

