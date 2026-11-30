<?php
require_once 'Conexion.php';

class Cita {
    private $id_cita;
    private $fecha_hora;
    private $estado;
    private $matricula;

    public function __construct() {}

    public function getIdCita() { return $this->id_cita; }
    public function setIdCita($id_cita) { $this->id_cita = $id_cita; }

    public function getFechaHora() { return $this->fecha_hora; }
    public function setFechaHora($fecha_hora) { $this->fecha_hora = $fecha_hora; }

    public function getEstado() { return $this->estado; }
    public function setEstado($estado) { $this->estado = $estado; }

    public function getMatricula() { return $this->matricula; }
    public function setMatricula($matricula) { $this->matricula = $matricula; }

    // Métodos CRUD
    public function crear() {
        $conexion = Conexion::getInstancia();
        $estado_inicial = $this->estado ?? 'pendiente';
        $sql = "INSERT INTO Cita (fecha_hora, estado, matricula) VALUES (?, ?, ?)";
        $stmt = $conexion->prepare($sql);
        return $stmt->execute([$this->fecha_hora, $estado_inicial, $this->matricula]);
    }

    public function actualizarEstado() {
        $conexion = Conexion::getInstancia();
        $sql = "UPDATE Cita SET estado = ? WHERE id_cita = ?";
        $stmt = $conexion->prepare($sql);
        return $stmt->execute([$this->estado, $this->id_cita]);
    }

    public function actualizarPorAdmin() {
        $conexion = Conexion::getInstancia();
        $sql = "UPDATE Cita SET fecha_hora = ?, estado = ? WHERE id_cita = ?";
        $stmt = $conexion->prepare($sql);
        return $stmt->execute([$this->fecha_hora, $this->estado, $this->id_cita]);
    }

    public function actualizarCita() {
        $conexion = Conexion::getInstancia();
        $sql = "UPDATE Cita SET matricula = ?, fecha_hora = ? WHERE id_cita = ?";
        $stmt = $conexion->prepare($sql);
        return $stmt->execute([$this->matricula, $this->fecha_hora, $this->id_cita]);
    }

    public function borrar() {
        $conexion = Conexion::getInstancia();
        $sql = "DELETE FROM Cita WHERE id_cita = ?";
        $stmt = $conexion->prepare($sql);
        return $stmt->execute([$this->id_cita]);
    }

    // Métodos de Lectura
    public static function listarPorMatricula($matricula_buscar) {
        $conexion = Conexion::getInstancia();
        $sql = "SELECT * FROM Cita WHERE matricula = ? ORDER BY fecha_hora DESC";
        $stmt = $conexion->prepare($sql);
        $stmt->execute([$matricula_buscar]);
        return $stmt->fetchAll(PDO::FETCH_CLASS, 'Cita');
    }

    public static function listarTodas() {
        $conexion = Conexion::getInstancia();
        $sql = "SELECT * FROM Cita ORDER BY fecha_hora ASC";
        $stmt = $conexion->query($sql);
        return $stmt->fetchAll(PDO::FETCH_CLASS, 'Cita');
    }
}
?>