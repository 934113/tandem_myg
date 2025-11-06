<?php

$servidor = "localhost";
$usuario = "root";
$contrasena = "";
$basededatos = "tandem_mg";

// Crear conexión
$conexion = new mysqli($servidor, $usuario, $contrasena, $basededatos);

// Verificar conexión
if ($conexion->connect_error) {
    die("Error de conexión: " . $conexion->connect_error);
}

// Asegurar codificación
$conexion->set_charset("utf8mb4");

?>

