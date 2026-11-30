<?php
header("Content-Type: application/json");
session_start();

require_once '../model/Conexion.php';
require_once '../model/Factura.php';
require_once '../model/LineaFactura.php';

if (!isset($_SESSION['id_usuario']) || !isset($_SESSION['rol']) || $_SESSION['rol'] !== 'admin') {
    http_response_code(403);
    echo json_encode(["exito" => false, "mensaje" => "Acceso denegado."]);
    exit;
}

try {
    $metodo = $_SERVER['REQUEST_METHOD'];

    if ($metodo === 'GET') {
        // Detalle de líneas de una factura usando tu método listarPorFactura()
        if (isset($_GET['id_factura'])) {
            $lineasObj = LineaFactura::listarPorFactura($_GET['id_factura']);
            $lineas = [];

            foreach ($lineasObj as $l) {
                $lineas[] = [
                    "id_linea" => $l->getIdLinea(),
                    "id_factura" => $l->getIdFactura(),
                    "concepto" => $l->getConcepto(),
                    "cantidad" => $l->getCantidad(),
                    "precio_unitario" => $l->getPrecioUnitario(),
                    "subtotal" => $l->getSubtotal()
                ];
            }

            echo json_encode(["exito" => true, "lineas" => $lineas]);
            exit;
        }

        // Listado global de facturas y clientes
        $conexion = Conexion::getInstancia();
        $sqlFacturas = "SELECT f.id_factura, f.fecha, f.total, f.dni_cliente, c.nombre AS nombre_cliente
                        FROM Factura f
                        LEFT JOIN Cliente c ON f.dni_cliente = c.dni
                        ORDER BY f.id_factura DESC";
        $stmtFacturas = $conexion->query($sqlFacturas);
        $facturas = $stmtFacturas->fetchAll(PDO::FETCH_ASSOC);

        $sqlClientes = "SELECT dni, nombre FROM Cliente ORDER BY nombre ASC";
        $stmtClientes = $conexion->query($sqlClientes);
        $clientes = $stmtClientes->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode([
            "exito" => true,
            "facturas" => $facturas,
            "clientes" => $clientes
        ]);
    }

    elseif ($metodo === 'POST') {
        $datos = json_decode(file_get_contents("php://input"), true);

        if (!$datos || !isset($datos['accion'])) {
            echo json_encode(["exito" => false, "mensaje" => "Acción no especificada."]);
            exit;
        }

        if ($datos['accion'] === 'crear_factura') {
            if (empty($datos['dni_cliente']) || empty($datos['fecha'])) {
                echo json_encode(["exito" => false, "mensaje" => "Selecciona un cliente y una fecha."]);
                exit;
            }

            $factura = new Factura();
            $factura->setFecha($datos['fecha']);
            $factura->setTotal(0.00);
            $factura->setDniCliente($datos['dni_cliente']);
            $factura->crear();

            echo json_encode([
                "exito" => true,
                "id_factura" => $factura->getIdFactura(),
                "mensaje" => "Factura creada."
            ]);
        }

        elseif ($datos['accion'] === 'agregar_linea') {
            if (empty($datos['id_factura']) || empty($datos['concepto']) || empty($datos['cantidad']) || !isset($datos['precio_unitario'])) {
                echo json_encode(["exito" => false, "mensaje" => "Rellena concepto, cantidad y precio."]);
                exit;
            }

            $linea = new LineaFactura();
            $linea->setIdFactura($datos['id_factura']);
            $linea->setConcepto(trim($datos['concepto']));
            $linea->setCantidad((int)$datos['cantidad']);
            $linea->setPrecioUnitario((float)$datos['precio_unitario']);
            $linea->crear();

            $factura = new Factura();
            $factura->setIdFactura($datos['id_factura']);
            $factura->recalcularTotal();

            echo json_encode(["exito" => true, "mensaje" => "Línea añadida y total actualizado."]);
        }
    }

    elseif ($metodo === 'DELETE') {
        $datos = json_decode(file_get_contents("php://input"), true);

        if (isset($datos['id_linea']) && isset($datos['id_factura'])) {
            $linea = new LineaFactura();
            $linea->setIdLinea($datos['id_linea']);
            $linea->borrar();

            $factura = new Factura();
            $factura->setIdFactura($datos['id_factura']);
            $factura->recalcularTotal();

            echo json_encode(["exito" => true, "mensaje" => "Línea eliminada."]);
        } elseif (isset($datos['id_factura'])) {
            $factura = new Factura();
            $factura->setIdFactura($datos['id_factura']);
            $factura->borrar();

            echo json_encode(["exito" => true, "mensaje" => "Factura eliminada."]);
        }
    }

} catch (Exception $e) {
    echo json_encode(["exito" => false, "mensaje" => "Error del servidor: " . $e->getMessage()]);
}
?>