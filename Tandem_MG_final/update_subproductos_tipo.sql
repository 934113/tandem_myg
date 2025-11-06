-- Script para actualizar los tipos de arreglo existentes
-- Ejecutar este script en phpMyAdmin

USE tandem_mg;

-- Primero, modificar el ENUM para agregar 'tipo_arreglo'
ALTER TABLE subproductos 
MODIFY COLUMN tipo ENUM('dulce','extra','formato','papel','tamaño','marco','cristal','tipo_taza','impresion','estilo','tipo_arreglo') NOT NULL;

-- Actualizar Arreglo Normal y Caja Sorpresa a tipo_arreglo
UPDATE subproductos 
SET tipo = 'tipo_arreglo' 
WHERE (nombre = 'Arreglo Normal' OR nombre = 'Caja Sorpresa') 
  AND categoria_id = 1;

-- Verificar que se actualizaron correctamente
SELECT id, nombre, tipo, precio FROM subproductos WHERE categoria_id = 1 ORDER BY orden;

