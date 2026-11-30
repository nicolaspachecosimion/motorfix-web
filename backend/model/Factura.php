<?php
require_once 'Conexion.php';

class Factura {
    private $id_factura;
    private $fecha;
    private $total;
    private $dni_cliente;

    public function __construct() {}

    public function getIdFactura() { return $this->id_factura; }
    public function setIdFactura($id_factura) { $this->id_factura = $id_factura; }

    public function getFecha() { return $this->fecha; }
    public function setFecha($fecha) { $this->fecha = $fecha; }

    public function getTotal() { return $this->total; }
    public function setTotal($total) { $this->total = $total; }

    public function getDniCliente() { return $this->dni_cliente; }
    public function setDniCliente($dni_cliente) { $this->dni_cliente = $dni_cliente; }

    // Métodos CRUD
    public function crear() {
        $conexion = Conexion::getInstancia();
        $total_inicial = $this->total ?? 0.00;
        $sql = "INSERT INTO Factura (fecha, total, dni_cliente) VALUES (?, ?, ?)";
        $stmt = $conexion->prepare($sql);
        $exito = $stmt->execute([$this->fecha, $total_inicial, $this->dni_cliente]);
        
        if ($exito) {
            $this->id_factura = $conexion->lastInsertId();
        }
        return $exito;
    }

    public function actualizarTotal() {
        $conexion = Conexion::getInstancia();
        $sql = "UPDATE Factura SET total = ? WHERE id_factura = ?";
        $stmt = $conexion->prepare($sql);
        return $stmt->execute([$this->total, $this->id_factura]);
    }

    public function recalcularTotal() {
        $conexion = Conexion::getInstancia();
        $sql = "SELECT SUM(cantidad * precio_unitario) AS suma FROM Linea_Factura WHERE id_factura = ?";
        $stmt = $conexion->prepare($sql);
        $stmt->execute([$this->id_factura]);
        $fila = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($fila && $fila['suma'] !== null) {
            $this->total = round($fila['suma'] * 1.21, 2);
        } else {
            $this->total = 0.00;
        }

        return $this->actualizarTotal();
    }

    public function borrar() {
        $conexion = Conexion::getInstancia();
        $sql = "DELETE FROM Factura WHERE id_factura = ?";
        $stmt = $conexion->prepare($sql);
        return $stmt->execute([$this->id_factura]);
    }

    // Métodos de Lectura 
    public static function listarPorCliente($dni_buscar) {
        $conexion = Conexion::getInstancia();
        $sql = "SELECT * FROM Factura WHERE dni_cliente = ? ORDER BY fecha DESC";
        $stmt = $conexion->prepare($sql);
        $stmt->execute([$dni_buscar]);
        return $stmt->fetchAll(PDO::FETCH_CLASS, 'Factura');
    }

    public static function obtenerPorId($id_buscar) {
        $conexion = Conexion::getInstancia();
        $sql = "SELECT * FROM Factura WHERE id_factura = ?";
        $stmt = $conexion->prepare($sql);
        $stmt->execute([$id_buscar]);
        $stmt->setFetchMode(PDO::FETCH_CLASS, 'Factura');
        return $stmt->fetch();
    }
}
?>