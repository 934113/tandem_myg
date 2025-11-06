<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/conexion.php';

$type = isset($_GET['type']) ? trim($_GET['type']) : '';
$period = isset($_GET['period']) ? trim($_GET['period']) : 'month';

try {
    switch ($type) {
        case 'sales':
            // Reporte de ventas por período
            $dateCondition = getDateCondition($period);
            $sql = "SELECT 
                        DATE(creado_en) AS fecha,
                        COUNT(*) AS total_pedidos,
                        COALESCE(SUM(total), 0) AS total_ventas,
                        COUNT(DISTINCT usuario_id) AS clientes_unicos
                    FROM pedidos 
                    WHERE estado IN ('pagado','procesando','enviado','completado') 
                    AND {$dateCondition}
                    GROUP BY DATE(creado_en)
                    ORDER BY fecha DESC
                    LIMIT 30";
            
            $res = $conexion->query($sql);
            $data = [];
            if ($res) {
                while ($row = $res->fetch_assoc()) {
                    $data[] = [
                        'fecha' => $row['fecha'],
                        'total_pedidos' => (int)$row['total_pedidos'],
                        'total_ventas' => (float)$row['total_ventas'],
                        'clientes_unicos' => (int)$row['clientes_unicos']
                    ];
                }
            }
            
            // Calcular totales
            $sqlTotal = "SELECT 
                            COUNT(*) AS total_pedidos,
                            COALESCE(SUM(total), 0) AS total_ventas,
                            COALESCE(AVG(total), 0) AS promedio_venta
                        FROM pedidos 
                        WHERE estado IN ('pagado','procesando','enviado','completado') 
                        AND {$dateCondition}";
            $resTotal = $conexion->query($sqlTotal);
            $totales = $resTotal ? $resTotal->fetch_assoc() : ['total_pedidos' => 0, 'total_ventas' => 0, 'promedio_venta' => 0];
            
            echo json_encode([
                'ok' => true,
                'period' => $period,
                'data' => $data,
                'totales' => [
                    'total_pedidos' => (int)$totales['total_pedidos'],
                    'total_ventas' => (float)$totales['total_ventas'],
                    'promedio_venta' => (float)$totales['promedio_venta']
                ]
            ]);
            break;
            
        case 'top-products':
            // Top productos más vendidos
            $dateCondition = getDateCondition($period);
            $sql = "SELECT 
                        p.id,
                        p.nombre,
                        p.precio,
                        COUNT(ip.id) AS veces_vendido,
                        COALESCE(SUM(ip.cantidad), 0) AS cantidad_total,
                        COALESCE(SUM(ip.precio_unitario * ip.cantidad), 0) AS ingresos_totales
                    FROM productos p
                    INNER JOIN items_pedido ip ON p.id = ip.producto_id
                    INNER JOIN pedidos ped ON ip.pedido_id = ped.id
                    WHERE ped.estado IN ('pagado','procesando','enviado','completado')
                    AND {$dateCondition}
                    GROUP BY p.id, p.nombre, p.precio
                    ORDER BY cantidad_total DESC, ingresos_totales DESC
                    LIMIT 10";
            
            $res = $conexion->query($sql);
            $data = [];
            if ($res) {
                while ($row = $res->fetch_assoc()) {
                    $data[] = [
                        'id' => (int)$row['id'],
                        'nombre' => $row['nombre'],
                        'precio' => (float)$row['precio'],
                        'veces_vendido' => (int)$row['veces_vendido'],
                        'cantidad_total' => (int)$row['cantidad_total'],
                        'ingresos_totales' => (float)$row['ingresos_totales']
                    ];
                }
            }
            
            echo json_encode(['ok' => true, 'data' => $data]);
            break;
            
        case 'top-customers':
            // Clientes más valiosos
            $dateCondition = getDateCondition($period);
            $sql = "SELECT 
                        u.id,
                        u.nombre,
                        u.correo,
                        COUNT(DISTINCT p.id) AS total_pedidos,
                        COALESCE(SUM(p.total), 0) AS total_gastado,
                        MAX(p.creado_en) AS ultima_compra
                    FROM usuarios u
                    INNER JOIN pedidos p ON u.id = p.usuario_id
                    WHERE u.rol = 'cliente'
                    AND p.estado IN ('pagado','procesando','enviado','completado')
                    AND {$dateCondition}
                    GROUP BY u.id, u.nombre, u.correo
                    ORDER BY total_gastado DESC
                    LIMIT 10";
            
            $res = $conexion->query($sql);
            $data = [];
            if ($res) {
                while ($row = $res->fetch_assoc()) {
                    $data[] = [
                        'id' => (int)$row['id'],
                        'nombre' => $row['nombre'],
                        'correo' => $row['correo'],
                        'total_pedidos' => (int)$row['total_pedidos'],
                        'total_gastado' => (float)$row['total_gastado'],
                        'ultima_compra' => $row['ultima_compra']
                    ];
                }
            }
            
            echo json_encode(['ok' => true, 'data' => $data]);
            break;
            
        case 'conversion':
            // Métricas de conversión
            $dateCondition = getDateCondition($period);
            
            // Total de pedidos creados
            $sqlTotal = "SELECT COUNT(*) AS total FROM pedidos WHERE {$dateCondition}";
            $resTotal = $conexion->query($sqlTotal);
            $totalPedidos = $resTotal ? (int)$resTotal->fetch_assoc()['total'] : 0;
            
            // Pedidos completados/pagados
            $sqlCompletados = "SELECT COUNT(*) AS total FROM pedidos 
                              WHERE estado IN ('pagado','procesando','enviado','completado') 
                              AND {$dateCondition}";
            $resCompletados = $conexion->query($sqlCompletados);
            $pedidosCompletados = $resCompletados ? (int)$resCompletados->fetch_assoc()['total'] : 0;
            
            // Pedidos pendientes
            $sqlPendientes = "SELECT COUNT(*) AS total FROM pedidos 
                             WHERE estado = 'pendiente' AND {$dateCondition}";
            $resPendientes = $conexion->query($sqlPendientes);
            $pedidosPendientes = $resPendientes ? (int)$resPendientes->fetch_assoc()['total'] : 0;
            
            // Pedidos cancelados
            $sqlCancelados = "SELECT COUNT(*) AS total FROM pedidos 
                             WHERE estado = 'cancelado' AND {$dateCondition}";
            $resCancelados = $conexion->query($sqlCancelados);
            $pedidosCancelados = $resCancelados ? (int)$resCancelados->fetch_assoc()['total'] : 0;
            
            // Total de usuarios registrados en el período
            $sqlUsuarios = "SELECT COUNT(*) AS total FROM usuarios 
                           WHERE rol = 'cliente' AND {$dateCondition}";
            $resUsuarios = $conexion->query($sqlUsuarios);
            $usuariosNuevos = $resUsuarios ? (int)$resUsuarios->fetch_assoc()['total'] : 0;
            
            $tasaConversion = $totalPedidos > 0 ? ($pedidosCompletados / $totalPedidos) * 100 : 0;
            $tasaCancelacion = $totalPedidos > 0 ? ($pedidosCancelados / $totalPedidos) * 100 : 0;
            
            echo json_encode([
                'ok' => true,
                'data' => [
                    'total_pedidos' => $totalPedidos,
                    'pedidos_completados' => $pedidosCompletados,
                    'pedidos_pendientes' => $pedidosPendientes,
                    'pedidos_cancelados' => $pedidosCancelados,
                    'usuarios_nuevos' => $usuariosNuevos,
                    'tasa_conversion' => round($tasaConversion, 2),
                    'tasa_cancelacion' => round($tasaCancelacion, 2)
                ]
            ]);
            break;
            
        case 'summary':
            // Resumen general
            $dateCondition = getDateCondition($period);
            
            // Ventas totales
            $sqlVentas = "SELECT COALESCE(SUM(total), 0) AS total FROM pedidos 
                         WHERE estado IN ('pagado','procesando','enviado','completado') 
                         AND {$dateCondition}";
            $resVentas = $conexion->query($sqlVentas);
            $ventasTotal = $resVentas ? (float)$resVentas->fetch_assoc()['total'] : 0;
            
            // Total de pedidos
            $sqlPedidos = "SELECT COUNT(*) AS total FROM pedidos 
                          WHERE estado IN ('pagado','procesando','enviado','completado') 
                          AND {$dateCondition}";
            $resPedidos = $conexion->query($sqlPedidos);
            $totalPedidos = $resPedidos ? (int)$resPedidos->fetch_assoc()['total'] : 0;
            
            // Promedio de venta
            $promedioVenta = $totalPedidos > 0 ? $ventasTotal / $totalPedidos : 0;
            
            echo json_encode([
                'ok' => true,
                'ventas_total' => $ventasTotal,
                'total_pedidos' => $totalPedidos,
                'promedio_venta' => round($promedioVenta, 2)
            ]);
            break;
            
        default:
            http_response_code(400);
            echo json_encode(['ok' => false, 'mensaje' => 'Tipo de reporte no válido']);
            break;
    }
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'mensaje' => $e->getMessage()]);
}

function getDateCondition($period) {
    switch ($period) {
        case 'today':
            return "DATE(creado_en) = CURDATE()";
        case 'week':
            return "YEARWEEK(creado_en, 1) = YEARWEEK(CURDATE(), 1)";
        case 'month':
            return "MONTH(creado_en) = MONTH(CURRENT_DATE()) AND YEAR(creado_en) = YEAR(CURRENT_DATE())";
        case 'year':
            return "YEAR(creado_en) = YEAR(CURRENT_DATE())";
        default:
            return "MONTH(creado_en) = MONTH(CURRENT_DATE()) AND YEAR(creado_en) = YEAR(CURRENT_DATE())";
    }
}
?>

