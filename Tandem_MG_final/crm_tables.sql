-- Tablas adicionales para CRM

-- PERFILES DE CLIENTE (extiende información de usuarios)
CREATE TABLE IF NOT EXISTS perfiles_cliente (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id BIGINT UNSIGNED NOT NULL UNIQUE,
  telefono VARCHAR(20) NULL,
  direccion TEXT NULL,
  fecha_nacimiento DATE NULL,
  genero ENUM('masculino','femenino','otro','prefiero_no_decir') NULL,
  preferencias JSON NULL, -- categorías favoritas, productos vistos, etc.
  valor_total_compras DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  total_pedidos INT NOT NULL DEFAULT 0,
  ultima_compra DATETIME NULL,
  segmento VARCHAR(50) NULL, -- VIP, Regular, Nuevo, etc.
  etiquetas JSON NULL, -- array de etiquetas
  notas TEXT NULL,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  INDEX (usuario_id),
  INDEX (segmento),
  INDEX (ultima_compra)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- INTERACCIONES CON CLIENTES (llamadas, emails, reuniones, etc.)
CREATE TABLE IF NOT EXISTS interacciones_cliente (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id BIGINT UNSIGNED NOT NULL,
  tipo ENUM('llamada','email','reunion','whatsapp','nota','visita','otro') NOT NULL,
  titulo VARCHAR(255) NOT NULL,
  descripcion TEXT NULL,
  fecha_programada DATETIME NULL,
  fecha_realizada DATETIME NULL,
  resultado ENUM('exitoso','pendiente','cancelado','no_contesto') NULL,
  creado_por BIGINT UNSIGNED NULL, -- admin que creó la interacción
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (creado_por) REFERENCES usuarios(id) ON DELETE SET NULL,
  INDEX (usuario_id),
  INDEX (fecha_programada),
  INDEX (tipo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- TAREAS Y RECORDATORIOS
CREATE TABLE IF NOT EXISTS tareas (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(255) NOT NULL,
  descripcion TEXT NULL,
  usuario_id BIGINT UNSIGNED NULL, -- cliente relacionado
  pedido_id BIGINT UNSIGNED NULL, -- pedido relacionado
  asignado_a BIGINT UNSIGNED NULL, -- admin asignado
  prioridad ENUM('baja','media','alta','urgente') NOT NULL DEFAULT 'media',
  estado ENUM('pendiente','en_proceso','completada','cancelada') NOT NULL DEFAULT 'pendiente',
  fecha_limite DATETIME NULL,
  fecha_completada DATETIME NULL,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL,
  FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE SET NULL,
  FOREIGN KEY (asignado_a) REFERENCES usuarios(id) ON DELETE SET NULL,
  INDEX (usuario_id),
  INDEX (estado),
  INDEX (fecha_limite),
  INDEX (prioridad)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- TICKETS DE SOPORTE
CREATE TABLE IF NOT EXISTS tickets_soporte (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id BIGINT UNSIGNED NOT NULL,
  pedido_id BIGINT UNSIGNED NULL,
  asunto VARCHAR(255) NOT NULL,
  descripcion TEXT NOT NULL,
  categoria ENUM('consulta','problema_pedido','devolucion','reembolso','otro') NOT NULL DEFAULT 'consulta',
  prioridad ENUM('baja','media','alta','urgente') NOT NULL DEFAULT 'media',
  estado ENUM('abierto','en_revision','en_espera_cliente','resuelto','cerrado') NOT NULL DEFAULT 'abierto',
  asignado_a BIGINT UNSIGNED NULL,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  resuelto_en DATETIME NULL,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE SET NULL,
  FOREIGN KEY (asignado_a) REFERENCES usuarios(id) ON DELETE SET NULL,
  INDEX (usuario_id),
  INDEX (estado),
  INDEX (prioridad),
  INDEX (categoria)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- MENSAJES DE TICKETS
CREATE TABLE IF NOT EXISTS mensajes_ticket (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  ticket_id BIGINT UNSIGNED NOT NULL,
  usuario_id BIGINT UNSIGNED NOT NULL, -- quien escribió el mensaje
  es_interno TINYINT(1) NOT NULL DEFAULT 0, -- si es nota interna del admin
  mensaje TEXT NOT NULL,
  adjuntos JSON NULL, -- URLs de archivos adjuntos
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (ticket_id) REFERENCES tickets_soporte(id) ON DELETE CASCADE,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  INDEX (ticket_id),
  INDEX (creado_en)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- CAMPAÑAS DE MARKETING
CREATE TABLE IF NOT EXISTS campanas_marketing (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(255) NOT NULL,
  descripcion TEXT NULL,
  tipo ENUM('email','whatsapp','sms','descuento','banner') NOT NULL,
  segmento JSON NULL, -- criterios de segmentación
  estado ENUM('borrador','programada','enviando','completada','cancelada') NOT NULL DEFAULT 'borrador',
  fecha_inicio DATETIME NULL,
  fecha_fin DATETIME NULL,
  contenido JSON NULL, -- contenido del mensaje/campaña
  estadisticas JSON NULL, -- abiertos, clicks, conversiones, etc.
  creado_por BIGINT UNSIGNED NULL,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (creado_por) REFERENCES usuarios(id) ON DELETE SET NULL,
  INDEX (estado),
  INDEX (fecha_inicio)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ACTIVIDAD DE CLIENTES (visitas, productos vistos, etc.)
CREATE TABLE IF NOT EXISTS actividad_cliente (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id BIGINT UNSIGNED NULL, -- NULL si es visitante anónimo
  sesion_id VARCHAR(255) NULL,
  tipo_accion ENUM('visita_pagina','vista_producto','agregar_carrito','inicio_sesion','busqueda','click') NOT NULL,
  entidad_tipo VARCHAR(50) NULL, -- 'producto', 'categoria', 'pagina'
  entidad_id BIGINT UNSIGNED NULL,
  datos_adicionales JSON NULL,
  ip_address VARCHAR(45) NULL,
  user_agent TEXT NULL,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL,
  INDEX (usuario_id),
  INDEX (tipo_accion),
  INDEX (creado_en),
  INDEX (sesion_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- COTIZACIONES (presupuestos para clientes)
CREATE TABLE IF NOT EXISTS cotizaciones (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id BIGINT UNSIGNED NOT NULL,
  numero_cotizacion VARCHAR(50) NOT NULL UNIQUE,
  total DECIMAL(12,2) NOT NULL,
  descuento DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  items JSON NOT NULL, -- productos y personalizaciones
  notas TEXT NULL,
  valido_hasta DATETIME NULL,
  estado ENUM('borrador','enviada','aceptada','rechazada','vencida','convertida_pedido') NOT NULL DEFAULT 'borrador',
  pedido_id BIGINT UNSIGNED NULL, -- si se convierte en pedido
  creado_por BIGINT UNSIGNED NULL,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE SET NULL,
  FOREIGN KEY (creado_por) REFERENCES usuarios(id) ON DELETE SET NULL,
  INDEX (usuario_id),
  INDEX (estado),
  INDEX (numero_cotizacion)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

