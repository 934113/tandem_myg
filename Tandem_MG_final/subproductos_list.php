<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/conexion.php';

$tipo = isset($_GET['tipo']) ? trim($_GET['tipo']) : '';
$categoria_id = isset($_GET['categoria_id']) && $_GET['categoria_id'] !== '' ? (int)$_GET['categoria_id'] : null;
$activo = isset($_GET['activo']) ? (int)$_GET['activo'] : 1;

$sql = 'SELECT s.id, s.nombre, s.tipo, s.categoria_id, s.precio, s.descripcion, s.personalizable, s.orden, s.activo, c.nombre AS categoria_nombre FROM subproductos s LEFT JOIN categorias c ON s.categoria_id = c.id WHERE 1=1';
$params = [];
$types = '';
$where = [];

if ($activo !== null) {
    $where[] = 's.activo = ?';
    $params[] = $activo;
    $types .= 'i';
}

if ($tipo !== '') {
    $where[] = 's.tipo = ?';
    $params[] = $tipo;
    $types .= 's';
}

if ($categoria_id !== null) {
    $where[] = '(s.categoria_id = ? OR s.categoria_id IS NULL)';
    $params[] = $categoria_id;
    $types .= 'i';
}

if ($where) {
    $sql .= ' AND ' . implode(' AND ', $where);
}

$sql .= ' ORDER BY s.orden ASC, s.nombre ASC';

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

