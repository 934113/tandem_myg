<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/conexion.php';

$estado = isset($_GET['estado']) ? trim($_GET['estado']) : '';
$prioridad = isset($_GET['prioridad']) ? trim($_GET['prioridad']) : '';

$sql = "SELECT 
    t.id,
    t.titulo,
    t.descripcion,
    t.usuario_id,
    t.pedido_id,
    t.prioridad,
    t.estado,
    t.fecha_limite,
    t.fecha_completada,
    t.creado_en,
    u.nombre AS cliente_nombre,
    u.correo AS cliente_correo,
    p.id AS pedido_numero
FROM tareas t
LEFT JOIN usuarios u ON t.usuario_id = u.id
LEFT JOIN pedidos p ON t.pedido_id = p.id
WHERE 1=1";

$params = [];
$types = '';
$where = [];

if ($estado !== '') {
    $where[] = 't.estado = ?';
    $params[] = $estado;
    $types .= 's';
}

if ($prioridad !== '') {
    $where[] = 't.prioridad = ?';
    $params[] = $prioridad;
    $types .= 's';
}

if ($where) {
    $sql .= ' AND ' . implode(' AND ', $where);
}

$sql .= ' ORDER BY 
    CASE t.prioridad 
        WHEN "urgente" THEN 1 
        WHEN "alta" THEN 2 
        WHEN "media" THEN 3 
        WHEN "baja" THEN 4 
    END,
    t.fecha_limite ASC,
    t.creado_en DESC
LIMIT 500';

if ($params) {
    $stmt = $conexion->prepare($sql);
    if ($stmt) {
        $stmt->bind_param($types, ...$params);
        $stmt->execute();
        $res = $stmt->get_result();
        $rows = $res ? $res->fetch_all(MYSQLI_ASSOC) : [];
        $stmt->close();
        echo json_encode($rows);
    } else {
        echo json_encode([]);
    }
} else {
    $res = $conexion->query($sql);
    $rows = $res ? $res->fetch_all(MYSQLI_ASSOC) : [];
    echo json_encode($rows);
}
?>

