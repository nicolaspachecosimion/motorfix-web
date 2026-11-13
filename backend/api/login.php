<?php
header("Content-Type: application/json");

session_start();

require_once '../model/Conexion.php';
require_once '../model/Usuario.php';

// Recibir los datos enviados por fetch()
$datos = json_decode(file_get_contents("php://input"), true);

if (!$datos || empty($datos['email']) || empty($datos['password'])) {
    echo json_encode(["exito" => false, "mensaje" => "Faltan credenciales."]);
    exit;
}

try {
    // Usar el método estático para buscar el usuario
    $usuario = Usuario::obtenerPorEmail($datos['email']);

    // Comprobar si el usuario existe y si la contraseña coincide con el hash de la BD
    if ($usuario && password_verify($datos['password'], $usuario->getPasswordHash())) {
        
        // Guardar datos en la sesión del servidor
        $_SESSION['id_usuario'] = $usuario->getIdUsuario();
        $_SESSION['email'] = $usuario->getEmail();
        $_SESSION['rol'] = $usuario->getRol();

        // Responder al frontend
        echo json_encode([
            "exito" => true, 
            "mensaje" => "Inicio de sesión correcto.",
            "rol" => $usuario->getRol()
        ]);
        
    } else {
        echo json_encode(["exito" => false, "mensaje" => "Email o contraseña incorrectos."]);
    }

} catch (Exception $e) {
    echo json_encode(["exito" => false, "mensaje" => "Error del servidor al procesar el login."]);
}
?>