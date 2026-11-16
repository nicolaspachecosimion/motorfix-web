<?php
require_once 'Conexion.php';

class LineaFactura {
    private $id_linea;
    private $id_factura;
    private $concepto;
    private $cantidad;
    private $precio_unitario;

    public function __construct() {}

    public function getIdLinea() { return $this->id_linea; }
    public function setIdLinea($id_linea) { $this->id_linea = $id_linea; }

    public function getIdFactura() { return $this->id_factura; }
    public function setIdFactura($id_factura) { $this->id_factura = $id_factura; }

    public function getConcepto() { return $this->concepto; }
    public function setConcepto($concepto) { $this->concepto = $concepto; }

    public function getCantidad() { return $this->cantidad; }
    public function setCantidad($cantidad) { $this->cantidad = $cantidad; }

    public function getPrecioUnitario() { return $this->precio_unitario; }
    public function setPrecioUnitario($precio_unitario) { $this->precio_unitario = $precio_unitario; }

    public function getSubtotal() {
        return $this->cantidad * $this->precio_unitario;
    }

    // Métodos CRUD 
    public function crear() {
        $conexion = Conexion::getInstancia();
        $cantidad_final = $this->cantidad ?? 1;
        $sql = "INSERT INTO Linea_Factura (id_factura, concepto, cantidad, precio_unitario) VALUES (?, ?, ?, ?)";
        $stmt = $conexion->prepare($sql);
        return $stmt->execute([$this->id_factura, $this->concepto, $cantidad_final, $this->precio_unitario]);
    }

    public function borrar() {
        $conexion = Conexion::getInstancia();
        $sql = "DELETE FROM Linea_Factura WHERE id_linea = ?";
        $stmt = $conexion->prepare($sql);
        return $stmt->execute([$this->id_linea]);
    }

    // Métodos de Lectura
    public static function listarPorFactura($id_factura_buscar) {
        $conexion = Conexion::getInstancia();
        $sql = "SELECT * FROM Linea_Factura WHERE id_factura = ?";
        $stmt = $conexion->prepare($sql);
        $stmt->execute([$id_factura_buscar]);
        return $stmt->fetchAll(PDO::FETCH_CLASS, 'LineaFactura');
    }
}
?>