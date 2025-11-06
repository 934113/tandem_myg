CREATE DATABASE IF NOT EXISTS tandem_mg
  CHARACTER SET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;
USE tandem_mg;

-- USUARIOS
CREATE TABLE usuarios (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  correo VARCHAR(255) NOT NULL UNIQUE,
  contrasena_hash VARCHAR(255) NOT NULL,
  rol ENUM('cliente','admin') NOT NULL DEFAULT 'cliente',
  activo TINYINT(1) NOT NULL DEFAULT 1,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX (correo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- CATEGORÍAS
CREATE TABLE categorias (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  identificador VARCHAR(150) NOT NULL UNIQUE,
  padre_id BIGINT UNSIGNED NULL,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (padre_id) REFERENCES categorias(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- PRODUCTOS
CREATE TABLE productos (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(255) NOT NULL,
  identificador VARCHAR(255) NOT NULL UNIQUE,
  descripcion TEXT,
  precio DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  codigo_sku VARCHAR(100) UNIQUE,
  existencia INT NOT NULL DEFAULT 0,
  categoria_id BIGINT UNSIGNED NULL,
  metadatos JSON NULL, -- datos extra (p. ej. dimensiones, materiales)
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE SET NULL,
  INDEX (nombre),
  INDEX (categoria_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- IMÁGENES / MEDIA DE PRODUCTOS
CREATE TABLE imagenes_producto (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  producto_id BIGINT UNSIGNED NOT NULL,
  url VARCHAR(1000) NOT NULL,
  texto_alternativo VARCHAR(255),
  posicion INT NOT NULL DEFAULT 0,
  es_principal TINYINT(1) NOT NULL DEFAULT 0,
  FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE,
  INDEX (producto_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- PERSONALIZACIONES DE PRODUCTO (guardan la configuración personalizada)
CREATE TABLE personalizaciones_producto (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  producto_id BIGINT UNSIGNED NOT NULL,
  usuario_id BIGINT UNSIGNED NULL, -- puede ser NULL si es invitado antes de registro
  datos JSON NOT NULL,             -- opciones seleccionadas, texto, colores, referencias a imágenes
  ajuste_precio DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL,
  INDEX (producto_id),
  INDEX (usuario_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- PEDIDOS
CREATE TABLE pedidos (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id BIGINT UNSIGNED NOT NULL,
  total DECIMAL(12,2) NOT NULL,
  estado ENUM('pendiente','pagado','procesando','enviado','completado','cancelado') NOT NULL DEFAULT 'pendiente',
  direccion_envio JSON NULL,
  direccion_facturacion JSON NULL,
  meta_pago JSON NULL,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE RESTRICT,
  INDEX (usuario_id),
  INDEX (estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ITEMS DE PEDIDO (vincula personalización si aplica)
CREATE TABLE items_pedido (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pedido_id BIGINT UNSIGNED NOT NULL,
  producto_id BIGINT UNSIGNED NOT NULL,
  cantidad INT NOT NULL DEFAULT 1,
  precio_unitario DECIMAL(10,2) NOT NULL,
  personalizacion_id BIGINT UNSIGNED NULL,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE,
  FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE RESTRICT,
  FOREIGN KEY (personalizacion_id) REFERENCES personalizaciones_producto(id) ON DELETE SET NULL,
  INDEX (pedido_id),
  INDEX (producto_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- CARRITOS (opcional; para persistir carrito de usuario)
CREATE TABLE carritos (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id BIGINT UNSIGNED NULL, -- NULL para carritos anónimos (usar sesion_id)
  sesion_id VARCHAR(255) NULL,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX (usuario_id),
  INDEX (sesion_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE items_carrito (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  carrito_id BIGINT UNSIGNED NOT NULL,
  producto_id BIGINT UNSIGNED NOT NULL,
  cantidad INT NOT NULL DEFAULT 1,
  personalizacion_id BIGINT UNSIGNED NULL,
  agregado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (carrito_id) REFERENCES carritos(id) ON DELETE CASCADE,
  FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE RESTRICT,
  FOREIGN KEY (personalizacion_id) REFERENCES personalizaciones_producto(id) ON DELETE SET NULL,
  INDEX (carrito_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
