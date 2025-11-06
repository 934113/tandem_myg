<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/conexion.php';

$out = [
  'total_usuarios' => 0,
  'total_productos' => 0,
  'pedidos_pendientes' => 0,
  'ventas_mes' => 0,
  'tareas_pendientes' => 0,
  'tickets_abiertos' => 0
];

try {
  $res = $conexion->query('SELECT COUNT(*) AS c FROM usuarios');
  if ($res) { $row = $res->fetch_assoc(); $out['total_usuarios'] = (int)$row['c']; }

  $res = $conexion->query('SELECT COUNT(*) AS c FROM productos');
  if ($res) { $row = $res->fetch_assoc(); $out['total_productos'] = (int)$row['c']; }

  $res = $conexion->query("SELECT COUNT(*) AS c FROM pedidos WHERE estado='pendiente'");
  if ($res) { $row = $res->fetch_assoc(); $out['pedidos_pendientes'] = (int)$row['c']; }

  // Ventas del mes (solo pedidos completados/pagados)
  $res = $conexion->query("SELECT COALESCE(SUM(total), 0) AS total FROM pedidos WHERE estado IN ('pagado','procesando','enviado','completado') AND MONTH(creado_en) = MONTH(CURRENT_DATE()) AND YEAR(creado_en) = YEAR(CURRENT_DATE())");
  if ($res) { $row = $res->fetch_assoc(); $out['ventas_mes'] = (float)$row['total']; }

  // Tareas pendientes (solo si la tabla existe)
  $res = $conexion->query("SHOW TABLES LIKE 'tareas'");
  if ($res && $res->num_rows > 0) {
    $res = $conexion->query("SELECT COUNT(*) AS c FROM tareas WHERE estado IN ('pendiente','en_proceso')");
    if ($res) { $row = $res->fetch_assoc(); $out['tareas_pendientes'] = (int)$row['c']; }
  }

  // Tickets abiertos (solo si la tabla existe)
  $res = $conexion->query("SHOW TABLES LIKE 'tickets_soporte'");
  if ($res && $res->num_rows > 0) {
    $res = $conexion->query("SELECT COUNT(*) AS c FROM tickets_soporte WHERE estado IN ('abierto','en_revision')");
    if ($res) { $row = $res->fetch_assoc(); $out['tickets_abiertos'] = (int)$row['c']; }
  }

  echo json_encode($out);
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['ok'=>false,'mensaje'=>$e->getMessage()]);
}
?>

