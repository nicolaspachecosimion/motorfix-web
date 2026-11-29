<?php
header("Content-Type: application/json");
session_start();

require_once '../model/Conexion.php';
require_once '../model/Cliente.php';
require_once '../model/Vehiculo.php';

if (!isset($_SESSION['id_usuario'])) {
    http_response_code(401);
    echo json_encode(["exito" => false, "mensaje" => "Sesión no iniciada."]);
    exit;
}

try {
    $conexion = Conexion::getInstancia();
    $cliente = Cliente::obtenerPorIdUsuario($conexion, $_SESSION['id_usuario']);

    if (!$cliente) {
        echo json_encode(["exito" => false, "mensaje" => "No se encontró ficha de cliente asociada."]);
        exit;
    }

    $dniCliente = $cliente->getDni();
    $metodo = $_SERVER['REQUEST_METHOD'];

    if ($metodo === 'GET') {
        $vehiculos = Vehiculo::listarPorCliente($dniCliente);
        $resultado = [];

        foreach ($vehiculos as $v) {
            $resultado[] = [
                "matricula" => $v->getMatricula(),
                "marca" => $v->getMarca(),
                "modelo" => $v->getModelo()
            ];
        }

        echo json_encode(["exito" => true, "vehiculos" => $resultado]);
    }

    elseif ($metodo === 'POST') {
        $datos = json_decode(file_get_contents("php://input"), true);

        if (!$datos || empty($datos['matricula']) || empty($datos['marca']) || empty($datos['modelo'])) {
            echo json_encode(["exito" => false, "mensaje" => "Todos los campos del vehículo son obligatorios."]);
            exit;
        }

        $vehiculo = new Vehiculo();
        $vehiculo->setMatricula(strtoupper(trim($datos['matricula'])));
        $vehiculo->setMarca(trim($datos['marca']));
        $vehiculo->setModelo(trim($datos['modelo']));
        $vehiculo->setDniCliente($dniCliente);

        $vehiculo->registrar();
        echo json_encode(["exito" => true, "mensaje" => "Vehículo registrado correctamente."]);
    }

    elseif ($metodo === 'PUT') {
        $datos = json_decode(file_get_contents("php://input"), true);

        if (!$datos || empty($datos['matricula']) || empty($datos['marca']) || empty($datos['modelo'])) {
            echo json_encode(["exito" => false, "mensaje" => "Matrícula, marca y modelo son obligatorios para modificar."]);
            exit;
        }

        $vehiculo = new Vehiculo();
        $vehiculo->setMatricula(strtoupper(trim($datos['matricula'])));
        $vehiculo->setMarca(trim($datos['marca']));
        $vehiculo->setModelo(trim($datos['modelo']));
        $vehiculo->setDniCliente($dniCliente);

        $vehiculo->actualizar();
        echo json_encode(["exito" => true, "mensaje" => "Vehículo modificado correctamente."]);
    }

    elseif ($metodo === 'DELETE') {
        $datos = json_decode(file_get_contents("php://input"), true);

        if (!$datos || empty($datos['matricula'])) {
            echo json_encode(["exito" => false, "mensaje" => "Falta la matrícula a eliminar."]);
            exit;
        }

        $vehiculo = new Vehiculo();
        $vehiculo->setMatricula(strtoupper(trim($datos['matricula'])));
        $vehiculo->borrar();

        echo json_encode(["exito" => true, "mensaje" => "Vehículo eliminado correctamente."]);
    }

} catch (PDOException $e) {
    if ($e->getCode() == 23000) {
        echo json_encode(["exito" => false, "mensaje" => "Esa matrícula ya está registrada en el sistema."]);
    } else {
        echo json_encode(["exito" => false, "mensaje" => "Error de base de datos: " . $e->getMessage()]);
    }
}
?>