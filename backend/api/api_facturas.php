<?php
header("Content-Type: application/json");
session_start();

require_once '../model/Conexion.php';
require_once '../model/Cliente.php';
require_once '../model/Factura.php';
require_once '../model/LineaFactura.php';

if (!isset($_SESSION['id_usuario'])) {
    http_response_code(401);
    echo json_encode(["exito" => false, "mensaje" => "No autorizado."]);
    exit;
}

try {
    $cliente = Cliente::obtenerPorUsuario($_SESSION['id_usuario']);
    if (!$cliente) {
        echo json_encode(["exito" => false, "mensaje" => "Cliente no encontrado."]);
        exit;
    }

    // Si pide el desglose de una factura concreta
    if (isset($_GET['id_factura'])) {
        $facturaObj = Factura::obtenerPorId($_GET['id_factura']);

        if (!$facturaObj || $facturaObj->getDniCliente() !== $cliente->getDni()) {
            echo json_encode(["exito" => false, "mensaje" => "Factura no encontrada."]);
            exit;
        }

        $lineasObj = LineaFactura::listarPorFactura($_GET['id_factura']);
        $lineas = [];

        foreach ($lineasObj as $l) {
            $lineas[] = [
                "id_linea" => $l->getIdLinea(),
                "concepto" => $l->getConcepto(),
                "cantidad" => $l->getCantidad(),
                "precio_unitario" => $l->getPrecioUnitario(),
                "subtotal" => $l->getSubtotal()
            ];
        }

        echo json_encode(["exito" => true, "lineas" => $lineas]);
        exit;
    }

    // Listado de facturas del cliente usando tu método listarPorCliente()
    $facturasObj = Factura::listarPorCliente($cliente->getDni());
    $facturas = [];

    foreach ($facturasObj as $f) {
        $facturas[] = [
            "id_factura" => $f->getIdFactura(),
            "fecha" => $f->getFecha(),
            "total" => $f->getTotal()
        ];
    }

    echo json_encode(["exito" => true, "facturas" => $facturas]);

} catch (Exception $e) {
    echo json_encode(["exito" => false, "mensaje" => "Error del servidor: " . $e->getMessage()]);
}
?>