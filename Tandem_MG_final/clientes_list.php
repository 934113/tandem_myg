<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/conexion.php';

$segmento = isset($_GET['segmento']) ? trim($_GET['segmento']) : '';
$q = isset($_GET['q']) ? trim($_GET['q']) : '';

$sql = "SELECT 
    u.id,
    u.nombre,
    u.correo,
    u.creado_en,
    COALESCE(pc.telefono, '') AS telefono,
    COALESCE(pc.segmento, 'Nuevo') AS segmento,
    COALESCE(pc.valor_total_compras, 0) AS valor_total_compras,
    COALESCE(pc.total_pedidos, 0) AS total_pedidos,
    pc.ultima_compra
FROM usuarios u
LEFT JOIN perfiles_cliente pc ON u.id = pc.usuario_id
WHERE u.rol = 'cliente'";

$params = [];
$types = '';
$where = [];

if ($segmento !== '') {
    $where[] = "(pc.segmento = ? OR (pc.segmento IS NULL AND ? = 'Nuevo'))";
    $params[] = $segmento;
    $params[] = $segmento;
    $types .= 'ss';
}

if ($q !== '') {
    $where[] = "(u.nombre LIKE ? OR u.correo LIKE ? OR pc.telefono LIKE ?)";
    $search = "%$q%";
    $params[] = $search;
    $params[] = $search;
    $params[] = $search;
    $types .= 'sss';
}

if ($where) {
    $sql .= ' AND ' . implode(' AND ', $where);
}

$sql .= ' ORDER BY pc.valor_total_compras DESC, u.creado_en DESC LIMIT 500';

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

