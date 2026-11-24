<?php
class Cliente {
    private $dni;
    private $nombre;
    private $telefono;
    private $id_usuario;

    public function __construct() {}

    public function getDni() { return $this->dni; }
    public function setDni($dni) { $this->dni = $dni; }

    public function getNombre() { return $this->nombre; }
    public function setNombre($nombre) { $this->nombre = $nombre; }

    public function getTelefono() { return $this->telefono; }
    public function setTelefono($telefono) { $this->telefono = $telefono; }

    public function getIdUsuario() { return $this->id_usuario; }
    public function setIdUsuario($id_usuario) { $this->id_usuario = $id_usuario; }

    // Métodos CRUD
    public function crear($conexion) {
        $sql = "INSERT INTO Cliente (dni, nombre, telefono, id_usuario) VALUES (?, ?, ?, ?)";
        $stmt = $conexion->prepare($sql);
        return $stmt->execute([$this->dni, $this->nombre, $this->telefono, $this->id_usuario]);
    }

    public function actualizar($conexion) {
        $sql = "UPDATE Cliente SET nombre = ?, telefono = ?, id_usuario = ? WHERE dni = ?";
        $stmt = $conexion->prepare($sql);
        return $stmt->execute([$this->nombre, $this->telefono, $this->id_usuario, $this->dni]);
    }

    // Métodos de lectura 
    public static function obtenerTodos($conexion) {
        $sql = "SELECT * FROM Cliente";
        $stmt = $conexion->query($sql);
        return $stmt->fetchAll(PDO::FETCH_CLASS, 'Cliente');
    }

    public static function obtenerPorDni($conexion, $dni_buscar) {
        $sql = "SELECT * FROM Cliente WHERE dni = ?";
        $stmt = $conexion->prepare($sql);
        $stmt->execute([$dni_buscar]);
        $stmt->setFetchMode(PDO::FETCH_CLASS, 'Cliente');
        return $stmt->fetch();
    }

    public static function obtenerPorIdUsuario($conexion, $id_usuario_buscar) {
        $sql = "SELECT * FROM Cliente WHERE id_usuario = ?";
        $stmt = $conexion->prepare($sql);
        $stmt->execute([$id_usuario_buscar]);
        $stmt->setFetchMode(PDO::FETCH_CLASS, 'Cliente');
        return $stmt->fetch();
    }
}
?>