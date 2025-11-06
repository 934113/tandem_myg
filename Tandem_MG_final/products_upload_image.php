<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: POST, OPTIONS');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/conexion.php';

$producto_id = isset($_POST['producto_id']) ? (int)$_POST['producto_id'] : 0;
if (!$producto_id) { http_response_code(400); echo json_encode(['ok'=>false,'mensaje'=>'ID de producto requerido']); exit; }

$upload_dir = __DIR__ . '/uploads/productos/';
if (!is_dir($upload_dir)) { mkdir($upload_dir, 0755, true); }

$uploaded = [];
$errors = [];

// Manejar múltiples archivos
$files_to_process = [];
if (isset($_FILES['imagenes']) && is_array($_FILES['imagenes']['name'])) {
    // Array de archivos múltiples
    $files = $_FILES['imagenes'];
    $count = count($files['name']);
    for ($i = 0; $i < $count; $i++) {
        $files_to_process[] = [
            'name' => $files['name'][$i],
            'type' => $files['type'][$i],
            'tmp_name' => $files['tmp_name'][$i],
            'error' => $files['error'][$i],
            'size' => $files['size'][$i]
        ];
    }
} elseif (isset($_FILES['imagenes'])) {
    // Un solo archivo
    $files_to_process[] = $_FILES['imagenes'];
}

foreach ($files_to_process as $i => $file) {
    if ($file['error'] !== UPLOAD_ERR_OK) {
        $errors[] = ($file['name'] ?? 'archivo') . ' - error en subida';
        continue;
    }
    
    $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    if (!in_array($ext, ['jpg','jpeg','png','gif','webp'])) {
        $errors[] = $file['name'] . ' - formato no permitido';
        continue;
    }
    
    $filename = 'prod_' . $producto_id . '_' . time() . '_' . $i . '.' . $ext;
    $target = $upload_dir . $filename;
    
    if (move_uploaded_file($file['tmp_name'], $target)) {
        $url = 'http://localhost/Tandem_MG_final/uploads/productos/' . $filename;
            
            // Obtener posición máxima
            $res = $conexion->query("SELECT MAX(posicion) AS max_pos FROM imagenes_producto WHERE producto_id = $producto_id");
            $row = $res ? $res->fetch_assoc() : null;
            $pos = ($row && $row['max_pos'] !== null) ? (int)$row['max_pos'] + 1 : 0;
            
            // Insertar en BD
            $stmt = $conexion->prepare('INSERT INTO imagenes_producto (producto_id, url, texto_alternativo, posicion, es_principal) VALUES (?, ?, ?, ?, ?)');
            $alt = $files['name'][$i];
            $es_principal = 0; // primera imagen será principal si no hay ninguna
            $check = $conexion->query("SELECT COUNT(*) AS c FROM imagenes_producto WHERE producto_id = $producto_id AND es_principal = 1");
            if ($check && $check->fetch_assoc()['c'] == 0) $es_principal = 1;
            
            $stmt->bind_param('issii', $producto_id, $url, $alt, $pos, $es_principal);
            $stmt->execute();
            $stmt->close();
            
            $uploaded[] = ['url' => $url, 'id' => $conexion->insert_id];
        } else {
            $errors[] = $file['name'] . ' - error al subir';
        }
}

if (count($uploaded) > 0) {
    echo json_encode(['ok' => true, 'subidas' => $uploaded, 'errores' => $errors]);
} else {
    http_response_code(400);
    echo json_encode(['ok' => false, 'mensaje' => 'No se subieron imágenes', 'errores' => $errors]);
}
?>

