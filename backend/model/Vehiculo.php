<?php
require_once 'Conexion.php';

class Vehiculo {
    private $matricula;
    private $marca;
    private $modelo;
    private $dni_cliente;

    public function __construct() {}

    public function getMatricula() { return $this->matricula; }
    public function setMatricula($matricula) { $this->matricula = $matricula; }

    public function getMarca() { return $this->marca; }
    public function setMarca($marca) { $this->marca = $marca; }

    public function getModelo() { return $this->modelo; }
    public function setModelo($modelo) { $this->modelo = $modelo; }

    public function getDniCliente() { return $this->dni_cliente; }
    public function setDniCliente($dni_cliente) { $this->dni_cliente = $dni_cliente; }

    // Métodos CRUD 
    public function registrar() {
        $conexion = Conexion::getInstancia();
        $sql = "INSERT INTO Vehiculo (matricula, marca, modelo, dni_cliente) VALUES (?, ?, ?, ?)";
        $stmt = $conexion->prepare($sql);
        return $stmt->execute([$this->matricula, $this->marca, $this->modelo, $this->dni_cliente]);
    }

    public function actualizar() {
        $conexion = Conexion::getInstancia();
        $sql = "UPDATE Vehiculo SET marca = ?, modelo = ?, dni_cliente = ? WHERE matricula = ?";
        $stmt = $conexion->prepare($sql);
        return $stmt->execute([$this->marca, $this->modelo, $this->dni_cliente, $this->matricula]);
    }

    public function borrar() {
        $conexion = Conexion::getInstancia();
        $sql = "DELETE FROM Vehiculo WHERE matricula = ?";
        $stmt = $conexion->prepare($sql);
        return $stmt->execute([$this->matricula]);
    }

    // Método de Lectura
    public static function listarPorCliente($dni_buscar) {
        $conexion = Conexion::getInstancia();
        $sql = "SELECT * FROM Vehiculo WHERE dni_cliente = ?";
        $stmt = $conexion->prepare($sql);
        $stmt->execute([$dni_buscar]);
        
        return $stmt->fetchAll(PDO::FETCH_CLASS, 'Vehiculo');
    }
}
?>