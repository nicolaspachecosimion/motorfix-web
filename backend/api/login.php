<?php
header("Content-Type: application/json");

session_start();

require_once '../model/Conexion.php';
require_once '../model/Usuario.php';

$datos = json_decode(file_get_contents("php://input"), true);

if (!$datos || empty(trim($datos['email'] ?? '')) || empty($datos['password'] ?? '')) {
    echo json_encode(["exito" => false, "mensaje" => "Faltan credenciales: introduce tu correo y contraseña."]);
    exit;
}

try {
    $usuario = Usuario::obtenerPorEmail(trim($datos['email']));

    if (!$usuario) {
        echo json_encode(["exito" => false, "mensaje" => "No existe ninguna cuenta registrada con ese correo electrónico."]);
        exit;
    }

    if (!password_verify($datos['password'], $usuario->getPasswordHash())) {
        echo json_encode(["exito" => false, "mensaje" => "La contraseña introducida no es correcta."]);
        exit;
    }

    $_SESSION['id_usuario'] = $usuario->getIdUsuario();
    $_SESSION['email'] = $usuario->getEmail();
    $_SESSION['rol'] = $usuario->getRol();

    echo json_encode([
        "exito" => true,
        "rol" => $usuario->getRol()
    ]);

} catch (Exception $e) {
    echo json_encode(["exito" => false, "mensaje" => "Error del servidor al procesar el inicio de sesión."]);
}
?>