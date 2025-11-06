CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  category ENUM('arreglos', 'fotos_mini', 'cuadros', 'tazas', 'invitaciones', 'temporada') NOT NULL,
  base_price DECIMAL(10,2) NOT NULL,
  description TEXT,
  images JSON,
  options JSON,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla para opciones de productos
CREATE TABLE product_options (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category VARCHAR(50) NOT NULL,
  option_type VARCHAR(50) NOT NULL,
  name VARCHAR(100) NOT NULL,
  price_modifier DECIMAL(10,2) DEFAULT 0,
  is_active BOOLEAN DEFAULT true
);

-- Insertar opciones base
INSERT INTO product_options (category, option_type, name, price_modifier) VALUES
-- Arreglos
('arreglos', 'tipo', 'Arreglo normal', 0),
('arreglos', 'tipo', 'Caja sorpresa', 50),
('arreglos', 'extras', 'Fragancia de vainilla', 30),
('arreglos', 'extras', 'Frasco con cacahuates', 45),
('arreglos', 'extras', 'Cuadro fotográfico personalizado', 150),
('arreglos', 'extras', 'Arreglo floral mediano', 120),
('arreglos', 'extras', 'Tarjeta con dedicatoria', 35),

-- Fotos mini
('fotos_mini', 'formato', 'polaroid', 0),
('fotos_mini', 'formato', 'mini iman', 15),
('fotos_mini', 'papel', 'mate', 0),
('fotos_mini', 'papel', 'brillante', 10),
('fotos_mini', 'extras', 'texto decorativo', 25),
('fotos_mini', 'extras', 'Marco mini', 35),

-- Cuadros
('cuadros', 'tamaño', '20x30', 0),
('cuadros', 'tamaño', '30x40', 100),
('cuadros', 'marco', 'Marco natural', 0),
('cuadros', 'marco', 'Negro', 50),
('cuadros', 'marco', 'Dorado', 80),
('cuadros', 'cristal', 'Normal', 0),
('cuadros', 'cristal', 'Antirreflejo', 120);