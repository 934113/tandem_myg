<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/conexion.php';

$res = $conexion->query('SELECT p.id, p.nombre, p.descripcion, p.precio, p.codigo_sku, p.existencia, p.categoria_id, p.identificador, p.metadatos, c.nombre AS categoria_nombre FROM productos p LEFT JOIN categorias c ON p.categoria_id = c.id ORDER BY p.id DESC LIMIT 500');
$rows = $res ? $res->fetch_all(MYSQLI_ASSOC) : [];

// Agregar imágenes principales
foreach ($rows as &$row) {
    $img_res = $conexion->query("SELECT url FROM imagenes_producto WHERE producto_id = {$row['id']} AND es_principal = 1 LIMIT 1");
    if ($img_res && $img_row = $img_res->fetch_assoc()) {
        $row['imagen_principal'] = $img_row['url'];
    } else {
        $img_res2 = $conexion->query("SELECT url FROM imagenes_producto WHERE producto_id = {$row['id']} ORDER BY posicion LIMIT 1");
        if ($img_res2 && $img_row2 = $img_res2->fetch_assoc()) {
            $row['imagen_principal'] = $img_row2['url'];
        } else {
            $row['imagen_principal'] = null;
        }
    }
}

echo json_encode($rows);
?>

