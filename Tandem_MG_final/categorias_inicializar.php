<?php
// Script para inicializar categorías
require_once __DIR__ . '/conexion.php';

$cats = [
    ['nombre' => 'Arreglos', 'identificador' => 'arreglos'],
    ['nombre' => 'Fotografías mini', 'identificador' => 'fotografias-mini'],
    ['nombre' => 'Cuadros fotográficos', 'identificador' => 'cuadros-fotograficos'],
    ['nombre' => 'Taza personalizada', 'identificador' => 'taza-personalizada'],
    ['nombre' => 'Invitaciones', 'identificador' => 'invitaciones'],
    ['nombre' => 'Regalos de temporada', 'identificador' => 'regalos-temporada']
];

foreach ($cats as $cat) {
    $stmt = $conexion->prepare('INSERT IGNORE INTO categorias (nombre, identificador) VALUES (?, ?)');
    $stmt->bind_param('ss', $cat['nombre'], $cat['identificador']);
    $stmt->execute();
    $stmt->close();
}

echo "Categorías inicializadas\n";
?>

