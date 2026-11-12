<?php
require_once 'Conexion.php';

class Usuario {
    private $id_usuario;
    private $email;
    private $password_hash;
    private $rol;
    private $auth_key;
    private $fecha_inicio_auth;
    private $fecha_fin_auth;

    public function __construct() {}

    public function getIdUsuario() { return $this->id_usuario; }
    public function setIdUsuario($id_usuario) { $this->id_usuario = $id_usuario; }

    public function getEmail() { return $this->email; }
    public function setEmail($email) { $this->email = $email; }

    public function getPasswordHash() { return $this->password_hash; }
    public function setPasswordHash($password_hash) { $this->password_hash = $password_hash; }

    public function getRol() { return $this->rol; }
    public function setRol($rol) { $this->rol = $rol; }

    // Métodos de Acción
    public function registrar() {
        $conexion = Conexion::getInstancia();
        // Por defecto, al registrarse será cliente
        $sql = "INSERT INTO Usuario (email, password_hash, rol) VALUES (?, ?, 'cliente')";
        $stmt = $conexion->prepare($sql);
        return $stmt->execute([$this->email, $this->password_hash]);
    }

    // Métodos de Lectura 
    public static function obtenerPorEmail($email_buscar) {
        $conexion = Conexion::getInstancia();
        $sql = "SELECT * FROM Usuario WHERE email = ?";
        $stmt = $conexion->prepare($sql);
        $stmt->execute([$email_buscar]);
        
        $stmt->setFetchMode(PDO::FETCH_CLASS, 'Usuario');
        return $stmt->fetch();
    }
}
?>