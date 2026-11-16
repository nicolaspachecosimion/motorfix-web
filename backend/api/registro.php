<?php
header("Content-Type: application/json");
require_once '../model/Conexion.php';
require_once '../model/Usuario.php';
require_once '../model/Cliente.php';

// Recibir los datos enviados desde el frontend en formato JSON
$datos = json_decode(file_get_contents("php://input"), true);

if (!$datos) {
    echo json_encode(["exito" => false, "mensaje" => "No se recibieron datos."]);
    exit;
}

try {
    // Instanciar y guardar el Usuario
    $usuario = new Usuario();
    $usuario->setEmail($datos['email']);
    // Encriptamos la contraseña
    $hash = password_hash($datos['password'], PASSWORD_BCRYPT);
    $usuario->setPasswordHash($hash);
    
    $conexion = Conexion::getInstancia();
    $usuario->registrar();

    // Obtener el ID del usuario recién creado para vincularlo al cliente
    $id_usuario_nuevo = $conexion->lastInsertId();

    // Instanciar y guardar el Cliente asociado
    $cliente = new Cliente();
    $cliente->setDni($datos['dni']);
    $cliente->setNombre($datos['nombre']);
    $cliente->setTelefono($datos['telefono']);
    $cliente->setIdUsuario($id_usuario_nuevo);
    
    $cliente->crear($conexion);

    // Responder al frontend que todo fue un éxito
    echo json_encode(["exito" => true, "mensaje" => "Cuenta creada correctamente."]);

} catch (Exception $e) {
    // Si el DNI o Email ya existen, la base de datos lanzará un error que capturamos aquí
    echo json_encode(["exito" => false, "mensaje" => "Error al registrar: " . $e->getMessage()]);
}
?>