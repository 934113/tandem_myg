-- Tabla de subproductos (dulces, extras, etc.)
CREATE TABLE IF NOT EXISTS subproductos (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(255) NOT NULL,
  tipo ENUM('dulce','extra','formato','papel','tamaño','marco','cristal','tipo_taza','impresion','estilo','tipo_arreglo') NOT NULL,
  categoria_id BIGINT UNSIGNED NULL, -- NULL = aplica a todas, o específico a una categoría
  precio DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  descripcion TEXT,
  activo TINYINT(1) NOT NULL DEFAULT 1,
  personalizable TINYINT(1) NOT NULL DEFAULT 0, -- Si requiere personalización adicional
  orden INT NOT NULL DEFAULT 0, -- Para ordenar en la UI
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE SET NULL,
  INDEX (tipo),
  INDEX (categoria_id),
  INDEX (activo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Datos iniciales para arreglos (categoria_id = 1)
INSERT INTO subproductos (nombre, tipo, categoria_id, precio, descripcion, activo, orden) VALUES
-- Tipo de arreglo
('Arreglo Normal', 'tipo_arreglo', 1, 0, 'Arreglo estándar', 1, 1),
('Caja Sorpresa', 'tipo_arreglo', 1, 50, 'Caja sorpresa decorada', 1, 2),
-- Dulces
('Chocolate Ferrero', 'dulce', 1, 30, 'Paquete de chocolates Ferrero', 1, 10),
('Mini barritas de fresa', 'dulce', 1, 20, 'Barritas de fresa mini', 1, 11),
('Mini Paleta Payaso', 'dulce', 1, 15, 'Paletas payaso mini', 1, 12),
('Selección variada', 'dulce', 1, 25, 'Mezcla variada de dulces', 1, 13),
-- Extras
('Fragancia de vainilla', 'extra', 1, 25, 'Fragancia de vainilla', 1, 20),
('Frasco con cacahuates', 'extra', 1, 30, 'Frasco con cacahuates', 1, 21),
('Cuadro fotográfico personalizado', 'extra', 1, 50, 'Cuadro fotográfico personalizado', 1, 22),
('Arreglo floral mediano', 'extra', 1, 60, 'Arreglo floral mediano', 1, 23),
('Tarjeta con dedicatoria', 'extra', 1, 10, 'Tarjeta con dedicatoria', 1, 24)
ON DUPLICATE KEY UPDATE nombre=nombre;

