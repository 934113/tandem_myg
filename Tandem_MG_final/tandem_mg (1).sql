-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 06-11-2025 a las 19:30:56
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `tandem_mg`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `actividad_cliente`
--

CREATE TABLE `actividad_cliente` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `usuario_id` bigint(20) UNSIGNED DEFAULT NULL,
  `sesion_id` varchar(255) DEFAULT NULL,
  `tipo_accion` enum('visita_pagina','vista_producto','agregar_carrito','inicio_sesion','busqueda','click') NOT NULL,
  `entidad_tipo` varchar(50) DEFAULT NULL,
  `entidad_id` bigint(20) UNSIGNED DEFAULT NULL,
  `datos_adicionales` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`datos_adicionales`)),
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `campanas_marketing`
--

CREATE TABLE `campanas_marketing` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `nombre` varchar(255) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `tipo` enum('email','whatsapp','sms','descuento','banner') NOT NULL,
  `segmento` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`segmento`)),
  `estado` enum('borrador','programada','enviando','completada','cancelada') NOT NULL DEFAULT 'borrador',
  `fecha_inicio` datetime DEFAULT NULL,
  `fecha_fin` datetime DEFAULT NULL,
  `contenido` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`contenido`)),
  `estadisticas` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`estadisticas`)),
  `creado_por` bigint(20) UNSIGNED DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `actualizado_en` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `carritos`
--

CREATE TABLE `carritos` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `usuario_id` bigint(20) UNSIGNED DEFAULT NULL,
  `sesion_id` varchar(255) DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `actualizado_en` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `categorias`
--

CREATE TABLE `categorias` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `identificador` varchar(150) NOT NULL,
  `padre_id` bigint(20) UNSIGNED DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `categorias`
--

INSERT INTO `categorias` (`id`, `nombre`, `identificador`, `padre_id`, `creado_en`) VALUES
(1, 'Arreglos', 'arreglos', NULL, '2025-11-05 18:39:12'),
(2, 'Fotografías mini', 'fotografias-mini', NULL, '2025-11-05 18:39:12'),
(3, 'Cuadros fotográficos', 'cuadros-fotograficos', NULL, '2025-11-05 18:39:12'),
(4, 'Taza personalizada', 'taza-personalizada', NULL, '2025-11-05 18:39:12'),
(5, 'Invitaciones', 'invitaciones', NULL, '2025-11-05 18:39:12'),
(6, 'Regalos de temporada', 'regalos-temporada', NULL, '2025-11-05 18:39:12');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `cotizaciones`
--

CREATE TABLE `cotizaciones` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `usuario_id` bigint(20) UNSIGNED NOT NULL,
  `numero_cotizacion` varchar(50) NOT NULL,
  `total` decimal(12,2) NOT NULL,
  `descuento` decimal(10,2) NOT NULL DEFAULT 0.00,
  `items` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`items`)),
  `notas` text DEFAULT NULL,
  `valido_hasta` datetime DEFAULT NULL,
  `estado` enum('borrador','enviada','aceptada','rechazada','vencida','convertida_pedido') NOT NULL DEFAULT 'borrador',
  `pedido_id` bigint(20) UNSIGNED DEFAULT NULL,
  `creado_por` bigint(20) UNSIGNED DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `actualizado_en` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `imagenes_producto`
--

CREATE TABLE `imagenes_producto` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `producto_id` bigint(20) UNSIGNED NOT NULL,
  `url` varchar(1000) NOT NULL,
  `texto_alternativo` varchar(255) DEFAULT NULL,
  `posicion` int(11) NOT NULL DEFAULT 0,
  `es_principal` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `imagenes_producto`
--

INSERT INTO `imagenes_producto` (`id`, `producto_id`, `url`, `texto_alternativo`, `posicion`, `es_principal`) VALUES
(1, 5, '/Tandem_MG_final/uploads/productos/prod_5_1762369893_0.jpg', '122.jpg', 0, 1),
(3, 5, 'http://localhost/Tandem_MG_final/uploads/productos/prod_5_1762370139_0.jpg', '122.jpg', 1, 0),
(4, 5, 'http://localhost/Tandem_MG_final/uploads/productos/prod_5_1762370152_0.jpg', '122.jpg', 2, 0),
(5, 5, 'http://localhost/Tandem_MG_final/uploads/productos/prod_5_1762370168_0.jpg', '122.jpg', 3, 0),
(6, 8, 'http://localhost/Tandem_MG_final/uploads/productos/prod_8_1762375570_0.jpg', '123.jpg', 0, 1),
(7, 10, 'http://localhost/Tandem_MG_final/uploads/productos/prod_10_1762376543_0.jpg', 'Taza TANDEM MYG.jpg', 0, 1),
(8, 11, 'http://localhost/Tandem_MG_final/uploads/productos/prod_11_1762376741_0.webp', 'canva-invitación-vertical-cumpleaños-moderno-blanco-negro-y-rosa-KpXAZNXXekw.webp', 0, 1),
(9, 9, 'http://localhost/Tandem_MG_final/uploads/productos/prod_9_1762376879_0.jpg', '487885526_122119524458762575_5089556369673717353_n.jpg', 0, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `interacciones_cliente`
--

CREATE TABLE `interacciones_cliente` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `usuario_id` bigint(20) UNSIGNED NOT NULL,
  `tipo` enum('llamada','email','reunion','whatsapp','nota','visita','otro') NOT NULL,
  `titulo` varchar(255) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `fecha_programada` datetime DEFAULT NULL,
  `fecha_realizada` datetime DEFAULT NULL,
  `resultado` enum('exitoso','pendiente','cancelado','no_contesto') DEFAULT NULL,
  `creado_por` bigint(20) UNSIGNED DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `items_carrito`
--

CREATE TABLE `items_carrito` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `carrito_id` bigint(20) UNSIGNED NOT NULL,
  `producto_id` bigint(20) UNSIGNED NOT NULL,
  `cantidad` int(11) NOT NULL DEFAULT 1,
  `personalizacion_id` bigint(20) UNSIGNED DEFAULT NULL,
  `agregado_en` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `items_pedido`
--

CREATE TABLE `items_pedido` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `pedido_id` bigint(20) UNSIGNED NOT NULL,
  `producto_id` bigint(20) UNSIGNED NOT NULL,
  `cantidad` int(11) NOT NULL DEFAULT 1,
  `precio_unitario` decimal(10,2) NOT NULL,
  `personalizacion_id` bigint(20) UNSIGNED DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `items_pedido`
--

INSERT INTO `items_pedido` (`id`, `pedido_id`, `producto_id`, `cantidad`, `precio_unitario`, `personalizacion_id`, `creado_en`) VALUES
(1, 1, 10, 1, 195.00, 1, '2025-11-05 22:02:44'),
(2, 2, 10, 1, 100.00, 2, '2025-11-05 22:06:31'),
(3, 3, 10, 1, 100.00, 3, '2025-11-05 22:10:37'),
(4, 4, 8, 1, 100.00, 4, '2025-11-05 22:24:19'),
(5, 5, 10, 1, 100.00, 5, '2025-11-06 05:54:45'),
(6, 6, 10, 1, 150.00, 6, '2025-11-06 07:28:11'),
(7, 7, 10, 1, 195.00, 7, '2025-11-06 07:53:40');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `mensajes_ticket`
--

CREATE TABLE `mensajes_ticket` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `ticket_id` bigint(20) UNSIGNED NOT NULL,
  `usuario_id` bigint(20) UNSIGNED NOT NULL,
  `es_interno` tinyint(1) NOT NULL DEFAULT 0,
  `mensaje` text NOT NULL,
  `adjuntos` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`adjuntos`)),
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `pedidos`
--

CREATE TABLE `pedidos` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `usuario_id` bigint(20) UNSIGNED NOT NULL,
  `total` decimal(12,2) NOT NULL,
  `estado` enum('pendiente','pagado','procesando','enviado','completado','cancelado') NOT NULL DEFAULT 'pendiente',
  `direccion_envio` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`direccion_envio`)),
  `direccion_facturacion` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`direccion_facturacion`)),
  `meta_pago` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`meta_pago`)),
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `actualizado_en` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `pedidos`
--

INSERT INTO `pedidos` (`id`, `usuario_id`, `total`, `estado`, `direccion_envio`, `direccion_facturacion`, `meta_pago`, `creado_en`, `actualizado_en`) VALUES
(1, 2, 195.00, 'completado', NULL, NULL, NULL, '2025-11-05 22:02:44', '2025-11-05 22:10:06'),
(2, 2, 100.00, 'completado', NULL, NULL, NULL, '2025-11-05 22:06:31', '2025-11-05 22:10:02'),
(3, 2, 100.00, 'pendiente', NULL, NULL, NULL, '2025-11-05 22:10:37', '2025-11-05 22:10:37'),
(4, 2, 100.00, 'pendiente', NULL, NULL, NULL, '2025-11-05 22:24:19', '2025-11-05 22:24:19'),
(5, 7, 100.00, 'completado', NULL, NULL, NULL, '2025-11-06 05:54:45', '2025-11-06 06:43:57'),
(6, 6, 150.00, 'pendiente', NULL, NULL, NULL, '2025-11-06 07:28:11', '2025-11-06 07:28:11'),
(7, 6, 195.00, 'pendiente', NULL, NULL, NULL, '2025-11-06 07:53:40', '2025-11-06 07:53:40');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `perfiles_cliente`
--

CREATE TABLE `perfiles_cliente` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `usuario_id` bigint(20) UNSIGNED NOT NULL,
  `telefono` varchar(20) DEFAULT NULL,
  `direccion` text DEFAULT NULL,
  `fecha_nacimiento` date DEFAULT NULL,
  `genero` enum('masculino','femenino','otro','prefiero_no_decir') DEFAULT NULL,
  `preferencias` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`preferencias`)),
  `valor_total_compras` decimal(12,2) NOT NULL DEFAULT 0.00,
  `total_pedidos` int(11) NOT NULL DEFAULT 0,
  `ultima_compra` datetime DEFAULT NULL,
  `segmento` varchar(50) DEFAULT NULL,
  `etiquetas` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`etiquetas`)),
  `notas` text DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `actualizado_en` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `perfiles_cliente`
--

INSERT INTO `perfiles_cliente` (`id`, `usuario_id`, `telefono`, `direccion`, `fecha_nacimiento`, `genero`, `preferencias`, `valor_total_compras`, `total_pedidos`, `ultima_compra`, `segmento`, `etiquetas`, `notas`, `creado_en`, `actualizado_en`) VALUES
(1, 7, NULL, NULL, NULL, NULL, NULL, 0.00, 0, NULL, 'Nuevo', NULL, NULL, '2025-11-06 05:54:45', '2025-11-06 05:54:45'),
(2, 9, '9351132314', 'AV 2DA SUR PONIENTE', NULL, NULL, NULL, 0.00, 0, NULL, NULL, NULL, NULL, '2025-11-06 06:25:08', '2025-11-06 06:25:08'),
(3, 11, '9611112233', 'AV 2DA SUR PONIENTE', NULL, NULL, NULL, 0.00, 0, NULL, NULL, NULL, NULL, '2025-11-06 06:33:32', '2025-11-06 06:33:32'),
(4, 6, NULL, NULL, NULL, NULL, NULL, 0.00, 0, NULL, 'Nuevo', NULL, NULL, '2025-11-06 07:28:11', '2025-11-06 07:28:11');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `personalizaciones_producto`
--

CREATE TABLE `personalizaciones_producto` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `producto_id` bigint(20) UNSIGNED NOT NULL,
  `usuario_id` bigint(20) UNSIGNED DEFAULT NULL,
  `datos` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`datos`)),
  `ajuste_precio` decimal(10,2) NOT NULL DEFAULT 0.00,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `personalizaciones_producto`
--

INSERT INTO `personalizaciones_producto` (`id`, `producto_id`, `usuario_id`, `datos`, `ajuste_precio`, `creado_en`) VALUES
(1, 10, 2, '{\"M\\u00e1gica\":{\"precio\":70},\"Dos caras\":{\"precio\":25},\"archivos\":[\"124.webp\"]}', 0.00, '2025-11-05 22:02:44'),
(2, 10, 2, '{\"Cer\\u00e1mica blanca\":{\"precio\":0},\"Una cara\":{\"precio\":0}}', 0.00, '2025-11-05 22:06:31'),
(3, 10, 2, '{\"Cer\\u00e1mica blanca\":{\"precio\":0},\"Una cara\":{\"precio\":0}}', 0.00, '2025-11-05 22:10:37'),
(4, 8, 2, '{\"Polaroid\":{\"precio\":0},\"Mate\":{\"precio\":0},\"archivos\":[\"124.webp\"]}', 0.00, '2025-11-05 22:24:19'),
(5, 10, 7, '{\"Cer\\u00e1mica blanca\":{\"precio\":0},\"Una cara\":{\"precio\":0}}', 0.00, '2025-11-06 05:54:45'),
(6, 10, 6, '{\"Cer\\u00e1mica blanca\":{\"precio\":0},\"Una cara\":{\"precio\":0}}', 0.00, '2025-11-06 07:28:11'),
(7, 10, 6, '{\"M\\u00e1gica\":{\"precio\":70},\"Dos caras\":{\"precio\":25}}', 0.00, '2025-11-06 07:53:40');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `productos`
--

CREATE TABLE `productos` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `nombre` varchar(255) NOT NULL,
  `identificador` varchar(255) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `precio` decimal(10,2) NOT NULL DEFAULT 0.00,
  `codigo_sku` varchar(100) DEFAULT NULL,
  `existencia` int(11) NOT NULL DEFAULT 0,
  `categoria_id` bigint(20) UNSIGNED DEFAULT NULL,
  `metadatos` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`metadatos`)),
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `actualizado_en` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `productos`
--

INSERT INTO `productos` (`id`, `nombre`, `identificador`, `descripcion`, `precio`, `codigo_sku`, `existencia`, `categoria_id`, `metadatos`, `creado_en`, `actualizado_en`) VALUES
(5, 'Arreglo de dulce', 'arreglo-de-dulce', 'arreglo de dulce', 200.00, '100', 5, 1, NULL, '2025-11-05 18:46:07', '2025-11-05 18:46:07'),
(8, 'Mini Fotografias', 'mini-fotografias', 'Mini Fotografias', 100.00, '101', 4, 2, NULL, '2025-11-05 20:46:02', '2025-11-05 22:24:19'),
(9, 'Cuadros fotográficos', 'cuadros-fotogr-ficos', 'Cuadros fotográficos', 180.00, '2', 5, 3, NULL, '2025-11-05 20:49:31', '2025-11-05 20:49:31'),
(10, 'Taza personalizada', 'taza-personalizada', 'Taza personalizada', 80.00, '3', 6, 4, NULL, '2025-11-05 20:51:00', '2025-11-06 07:53:40'),
(11, 'Invitaciones', 'invitaciones', 'Invitaciones', 100.00, '4', 20, 5, NULL, '2025-11-05 20:56:43', '2025-11-05 20:56:43');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `subproductos`
--

CREATE TABLE `subproductos` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `nombre` varchar(255) NOT NULL,
  `tipo` enum('dulce','extra','formato','papel','tamaño','marco','cristal','tipo_taza','impresion','estilo','tipo_arreglo') NOT NULL,
  `categoria_id` bigint(20) UNSIGNED DEFAULT NULL,
  `precio` decimal(10,2) NOT NULL DEFAULT 0.00,
  `descripcion` text DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `personalizable` tinyint(1) NOT NULL DEFAULT 0,
  `orden` int(11) NOT NULL DEFAULT 0,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `subproductos`
--

INSERT INTO `subproductos` (`id`, `nombre`, `tipo`, `categoria_id`, `precio`, `descripcion`, `activo`, `personalizable`, `orden`, `creado_en`) VALUES
(1, 'Arreglo Normal', 'tipo_arreglo', 1, 0.00, 'Arreglo estándar', 1, 1, 1, '2025-11-05 20:30:33'),
(2, 'Caja Sorpresa', 'tipo_arreglo', 1, 100.00, 'Caja sorpresa decorada', 1, 0, 2, '2025-11-05 20:30:33'),
(3, 'Chocolate Ferrero', 'dulce', 1, 30.00, 'Paquete de chocolates Ferrero', 1, 0, 10, '2025-11-05 20:30:33'),
(4, 'Mini barritas de fresa', 'dulce', 1, 20.00, 'Barritas de fresa mini', 1, 0, 11, '2025-11-05 20:30:33'),
(5, 'Mini Paleta Payaso', 'dulce', 1, 15.00, 'Paletas payaso mini', 1, 0, 12, '2025-11-05 20:30:33'),
(6, 'Selección variada', 'dulce', 1, 25.00, 'Mezcla variada de dulces', 1, 0, 13, '2025-11-05 20:30:33'),
(7, 'Fragancia de vainilla', 'extra', 1, 25.00, 'Fragancia de vainilla', 1, 0, 20, '2025-11-05 20:30:33'),
(8, 'Frasco con cacahuates', 'extra', 1, 30.00, 'Frasco con cacahuates', 1, 0, 21, '2025-11-05 20:30:33'),
(9, 'Cuadro fotográfico personalizado', 'extra', 1, 50.00, 'Cuadro fotográfico personalizado', 1, 0, 22, '2025-11-05 20:30:33'),
(10, 'Arreglo floral mediano', 'extra', 1, 60.00, 'Arreglo floral mediano', 1, 0, 23, '2025-11-05 20:30:33'),
(11, 'Tarjeta con dedicatoria', 'extra', 1, 10.00, 'Tarjeta con dedicatoria', 1, 0, 24, '2025-11-05 20:30:33');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `tareas`
--

CREATE TABLE `tareas` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `titulo` varchar(255) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `usuario_id` bigint(20) UNSIGNED DEFAULT NULL,
  `pedido_id` bigint(20) UNSIGNED DEFAULT NULL,
  `asignado_a` bigint(20) UNSIGNED DEFAULT NULL,
  `prioridad` enum('baja','media','alta','urgente') NOT NULL DEFAULT 'media',
  `estado` enum('pendiente','en_proceso','completada','cancelada') NOT NULL DEFAULT 'pendiente',
  `fecha_limite` datetime DEFAULT NULL,
  `fecha_completada` datetime DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `actualizado_en` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `tickets_soporte`
--

CREATE TABLE `tickets_soporte` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `usuario_id` bigint(20) UNSIGNED NOT NULL,
  `pedido_id` bigint(20) UNSIGNED DEFAULT NULL,
  `asunto` varchar(255) NOT NULL,
  `descripcion` text NOT NULL,
  `categoria` enum('consulta','problema_pedido','devolucion','reembolso','otro') NOT NULL DEFAULT 'consulta',
  `prioridad` enum('baja','media','alta','urgente') NOT NULL DEFAULT 'media',
  `estado` enum('abierto','en_revision','en_espera_cliente','resuelto','cerrado') NOT NULL DEFAULT 'abierto',
  `asignado_a` bigint(20) UNSIGNED DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `actualizado_en` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `resuelto_en` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `correo` varchar(255) NOT NULL,
  `contrasena_hash` varchar(255) NOT NULL,
  `rol` enum('cliente','admin') NOT NULL DEFAULT 'cliente',
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `actualizado_en` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id`, `nombre`, `correo`, `contrasena_hash`, `rol`, `activo`, `creado_en`, `actualizado_en`) VALUES
(2, 'Eloy Vicente Cadena', 'vicentecadena454@gmail.com', '$2y$10$LB2MhqK7B5PSIzrfRhGBeuOD//naR/PPc7./Q3GVa2UVhhA8ZD2DG', 'admin', 1, '2025-11-05 06:51:11', '2025-11-05 15:35:54'),
(4, 'Jose Armando', 'l22270514@tuxtla.tecnm.mx', '$2y$10$rnMjx3qcle1dYwkGwrdeZ.SECtAYbxS1Izf8Q1lGB18bxDhuTtTtK', 'cliente', 1, '2025-11-05 14:45:42', '2025-11-05 14:45:42'),
(5, 'Administrador', 'support@tandemmyg.com', 'admin', 'admin', 1, '2025-11-05 15:31:56', '2025-11-05 15:31:56'),
(6, 'Yamilet', 'yamilet@gmail.com', '$2y$10$qY8t6.zSa.1jAS4WRELbP.3Rs2fEJCNJhbF3mH4x9lq2k.ykb7tei', 'cliente', 1, '2025-11-05 16:37:51', '2025-11-05 16:37:51'),
(7, 'Andres', 'maler11@suescumt.com', '$2y$10$N6er4K.cJkixXRlFtsgDP.yXKGvRxZ38264QWrwwIJpVKQbKErkCi', 'cliente', 1, '2025-11-06 05:54:07', '2025-11-06 05:54:07'),
(9, 'Diego', 'diego@gmail.com', '$2y$10$nyKjOpf93pNQkMzDDraH6eSk445UEwu2.NUySu0Oz4W/2.3QdpY4e', 'cliente', 1, '2025-11-06 06:25:08', '2025-11-06 06:25:08'),
(11, 'Fatima', 'fatima@gmail.com', '$2y$10$Qd/NF9Op2DJrEiJ2uRfs6.b8XK94dF/VoQH9ba6Y7BLxqZU9/kGUO', 'cliente', 1, '2025-11-06 06:33:32', '2025-11-06 06:33:32');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `actividad_cliente`
--
ALTER TABLE `actividad_cliente`
  ADD PRIMARY KEY (`id`),
  ADD KEY `usuario_id` (`usuario_id`),
  ADD KEY `tipo_accion` (`tipo_accion`),
  ADD KEY `creado_en` (`creado_en`),
  ADD KEY `sesion_id` (`sesion_id`);

--
-- Indices de la tabla `campanas_marketing`
--
ALTER TABLE `campanas_marketing`
  ADD PRIMARY KEY (`id`),
  ADD KEY `creado_por` (`creado_por`),
  ADD KEY `estado` (`estado`),
  ADD KEY `fecha_inicio` (`fecha_inicio`);

--
-- Indices de la tabla `carritos`
--
ALTER TABLE `carritos`
  ADD PRIMARY KEY (`id`),
  ADD KEY `usuario_id` (`usuario_id`),
  ADD KEY `sesion_id` (`sesion_id`);

--
-- Indices de la tabla `categorias`
--
ALTER TABLE `categorias`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `identificador` (`identificador`),
  ADD KEY `padre_id` (`padre_id`);

--
-- Indices de la tabla `cotizaciones`
--
ALTER TABLE `cotizaciones`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `numero_cotizacion` (`numero_cotizacion`),
  ADD KEY `pedido_id` (`pedido_id`),
  ADD KEY `creado_por` (`creado_por`),
  ADD KEY `usuario_id` (`usuario_id`),
  ADD KEY `estado` (`estado`),
  ADD KEY `numero_cotizacion_2` (`numero_cotizacion`);

--
-- Indices de la tabla `imagenes_producto`
--
ALTER TABLE `imagenes_producto`
  ADD PRIMARY KEY (`id`),
  ADD KEY `producto_id` (`producto_id`);

--
-- Indices de la tabla `interacciones_cliente`
--
ALTER TABLE `interacciones_cliente`
  ADD PRIMARY KEY (`id`),
  ADD KEY `creado_por` (`creado_por`),
  ADD KEY `usuario_id` (`usuario_id`),
  ADD KEY `fecha_programada` (`fecha_programada`),
  ADD KEY `tipo` (`tipo`);

--
-- Indices de la tabla `items_carrito`
--
ALTER TABLE `items_carrito`
  ADD PRIMARY KEY (`id`),
  ADD KEY `producto_id` (`producto_id`),
  ADD KEY `personalizacion_id` (`personalizacion_id`),
  ADD KEY `carrito_id` (`carrito_id`);

--
-- Indices de la tabla `items_pedido`
--
ALTER TABLE `items_pedido`
  ADD PRIMARY KEY (`id`),
  ADD KEY `personalizacion_id` (`personalizacion_id`),
  ADD KEY `pedido_id` (`pedido_id`),
  ADD KEY `producto_id` (`producto_id`);

--
-- Indices de la tabla `mensajes_ticket`
--
ALTER TABLE `mensajes_ticket`
  ADD PRIMARY KEY (`id`),
  ADD KEY `usuario_id` (`usuario_id`),
  ADD KEY `ticket_id` (`ticket_id`),
  ADD KEY `creado_en` (`creado_en`);

--
-- Indices de la tabla `pedidos`
--
ALTER TABLE `pedidos`
  ADD PRIMARY KEY (`id`),
  ADD KEY `usuario_id` (`usuario_id`),
  ADD KEY `estado` (`estado`);

--
-- Indices de la tabla `perfiles_cliente`
--
ALTER TABLE `perfiles_cliente`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `usuario_id` (`usuario_id`),
  ADD KEY `usuario_id_2` (`usuario_id`),
  ADD KEY `segmento` (`segmento`),
  ADD KEY `ultima_compra` (`ultima_compra`);

--
-- Indices de la tabla `personalizaciones_producto`
--
ALTER TABLE `personalizaciones_producto`
  ADD PRIMARY KEY (`id`),
  ADD KEY `producto_id` (`producto_id`),
  ADD KEY `usuario_id` (`usuario_id`);

--
-- Indices de la tabla `productos`
--
ALTER TABLE `productos`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `identificador` (`identificador`),
  ADD UNIQUE KEY `codigo_sku` (`codigo_sku`),
  ADD KEY `nombre` (`nombre`),
  ADD KEY `categoria_id` (`categoria_id`);

--
-- Indices de la tabla `subproductos`
--
ALTER TABLE `subproductos`
  ADD PRIMARY KEY (`id`),
  ADD KEY `tipo` (`tipo`),
  ADD KEY `categoria_id` (`categoria_id`),
  ADD KEY `activo` (`activo`);

--
-- Indices de la tabla `tareas`
--
ALTER TABLE `tareas`
  ADD PRIMARY KEY (`id`),
  ADD KEY `pedido_id` (`pedido_id`),
  ADD KEY `asignado_a` (`asignado_a`),
  ADD KEY `usuario_id` (`usuario_id`),
  ADD KEY `estado` (`estado`),
  ADD KEY `fecha_limite` (`fecha_limite`),
  ADD KEY `prioridad` (`prioridad`);

--
-- Indices de la tabla `tickets_soporte`
--
ALTER TABLE `tickets_soporte`
  ADD PRIMARY KEY (`id`),
  ADD KEY `pedido_id` (`pedido_id`),
  ADD KEY `asignado_a` (`asignado_a`),
  ADD KEY `usuario_id` (`usuario_id`),
  ADD KEY `estado` (`estado`),
  ADD KEY `prioridad` (`prioridad`),
  ADD KEY `categoria` (`categoria`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `correo` (`correo`),
  ADD KEY `correo_2` (`correo`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `actividad_cliente`
--
ALTER TABLE `actividad_cliente`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `campanas_marketing`
--
ALTER TABLE `campanas_marketing`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `carritos`
--
ALTER TABLE `carritos`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `categorias`
--
ALTER TABLE `categorias`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT de la tabla `cotizaciones`
--
ALTER TABLE `cotizaciones`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `imagenes_producto`
--
ALTER TABLE `imagenes_producto`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT de la tabla `interacciones_cliente`
--
ALTER TABLE `interacciones_cliente`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `items_carrito`
--
ALTER TABLE `items_carrito`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `items_pedido`
--
ALTER TABLE `items_pedido`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT de la tabla `mensajes_ticket`
--
ALTER TABLE `mensajes_ticket`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `pedidos`
--
ALTER TABLE `pedidos`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT de la tabla `perfiles_cliente`
--
ALTER TABLE `perfiles_cliente`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT de la tabla `personalizaciones_producto`
--
ALTER TABLE `personalizaciones_producto`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT de la tabla `productos`
--
ALTER TABLE `productos`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT de la tabla `subproductos`
--
ALTER TABLE `subproductos`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT de la tabla `tareas`
--
ALTER TABLE `tareas`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `tickets_soporte`
--
ALTER TABLE `tickets_soporte`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `actividad_cliente`
--
ALTER TABLE `actividad_cliente`
  ADD CONSTRAINT `actividad_cliente_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL;

--
-- Filtros para la tabla `campanas_marketing`
--
ALTER TABLE `campanas_marketing`
  ADD CONSTRAINT `campanas_marketing_ibfk_1` FOREIGN KEY (`creado_por`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL;

--
-- Filtros para la tabla `categorias`
--
ALTER TABLE `categorias`
  ADD CONSTRAINT `categorias_ibfk_1` FOREIGN KEY (`padre_id`) REFERENCES `categorias` (`id`) ON DELETE SET NULL;

--
-- Filtros para la tabla `cotizaciones`
--
ALTER TABLE `cotizaciones`
  ADD CONSTRAINT `cotizaciones_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `cotizaciones_ibfk_2` FOREIGN KEY (`pedido_id`) REFERENCES `pedidos` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `cotizaciones_ibfk_3` FOREIGN KEY (`creado_por`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL;

--
-- Filtros para la tabla `imagenes_producto`
--
ALTER TABLE `imagenes_producto`
  ADD CONSTRAINT `imagenes_producto_ibfk_1` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `interacciones_cliente`
--
ALTER TABLE `interacciones_cliente`
  ADD CONSTRAINT `interacciones_cliente_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `interacciones_cliente_ibfk_2` FOREIGN KEY (`creado_por`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL;

--
-- Filtros para la tabla `items_carrito`
--
ALTER TABLE `items_carrito`
  ADD CONSTRAINT `items_carrito_ibfk_1` FOREIGN KEY (`carrito_id`) REFERENCES `carritos` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `items_carrito_ibfk_2` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`),
  ADD CONSTRAINT `items_carrito_ibfk_3` FOREIGN KEY (`personalizacion_id`) REFERENCES `personalizaciones_producto` (`id`) ON DELETE SET NULL;

--
-- Filtros para la tabla `items_pedido`
--
ALTER TABLE `items_pedido`
  ADD CONSTRAINT `items_pedido_ibfk_1` FOREIGN KEY (`pedido_id`) REFERENCES `pedidos` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `items_pedido_ibfk_2` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`),
  ADD CONSTRAINT `items_pedido_ibfk_3` FOREIGN KEY (`personalizacion_id`) REFERENCES `personalizaciones_producto` (`id`) ON DELETE SET NULL;

--
-- Filtros para la tabla `mensajes_ticket`
--
ALTER TABLE `mensajes_ticket`
  ADD CONSTRAINT `mensajes_ticket_ibfk_1` FOREIGN KEY (`ticket_id`) REFERENCES `tickets_soporte` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `mensajes_ticket_ibfk_2` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `pedidos`
--
ALTER TABLE `pedidos`
  ADD CONSTRAINT `pedidos_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`);

--
-- Filtros para la tabla `perfiles_cliente`
--
ALTER TABLE `perfiles_cliente`
  ADD CONSTRAINT `perfiles_cliente_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `personalizaciones_producto`
--
ALTER TABLE `personalizaciones_producto`
  ADD CONSTRAINT `personalizaciones_producto_ibfk_1` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `personalizaciones_producto_ibfk_2` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL;

--
-- Filtros para la tabla `productos`
--
ALTER TABLE `productos`
  ADD CONSTRAINT `productos_ibfk_1` FOREIGN KEY (`categoria_id`) REFERENCES `categorias` (`id`) ON DELETE SET NULL;

--
-- Filtros para la tabla `subproductos`
--
ALTER TABLE `subproductos`
  ADD CONSTRAINT `subproductos_ibfk_1` FOREIGN KEY (`categoria_id`) REFERENCES `categorias` (`id`) ON DELETE SET NULL;

--
-- Filtros para la tabla `tareas`
--
ALTER TABLE `tareas`
  ADD CONSTRAINT `tareas_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `tareas_ibfk_2` FOREIGN KEY (`pedido_id`) REFERENCES `pedidos` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `tareas_ibfk_3` FOREIGN KEY (`asignado_a`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL;

--
-- Filtros para la tabla `tickets_soporte`
--
ALTER TABLE `tickets_soporte`
  ADD CONSTRAINT `tickets_soporte_ibfk_1` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `tickets_soporte_ibfk_2` FOREIGN KEY (`pedido_id`) REFERENCES `pedidos` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `tickets_soporte_ibfk_3` FOREIGN KEY (`asignado_a`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
