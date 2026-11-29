<?php
header("Content-Type: application/json");
session_start();

require_once '../model/Conexion.php';
require_once '../model/Cliente.php';
require_once '../model/Vehiculo.php';
require_once '../model/Cita.php';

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
    $vehiculosCliente = Vehiculo::listarPorCliente($dniCliente);
    $metodo = $_SERVER['REQUEST_METHOD'];

    if ($metodo === 'GET') {
        $resultado = [];

        foreach ($vehiculosCliente as $v) {
            $citasVehiculo = Cita::listarPorMatricula($v->getMatricula());

            foreach ($citasVehiculo as $c) {
                $resultado[] = [
                    "id_cita" => $c->getIdCita(),
                    "matricula" => $c->getMatricula(),
                    "vehiculo" => $v->getMatricula() . " (" . $v->getMarca() . " " . $v->getModelo() . ")",
                    "fecha_hora" => $c->getFechaHora(),
                    "estado" => $c->getEstado()
                ];
            }
        }

        echo json_encode(["exito" => true, "citas" => $resultado]);
    }

    elseif ($metodo === 'POST') {
        $datos = json_decode(file_get_contents("php://input"), true);

        if (!$datos || empty($datos['matricula']) || empty($datos['fecha_hora'])) {
            echo json_encode(["exito" => false, "mensaje" => "Debes seleccionar un vehículo, una fecha y una hora."]);
            exit;
        }

        $matriculaSeleccionada = strtoupper(trim($datos['matricula']));
        $esSuVehiculo = false;
        foreach ($vehiculosCliente as $v) {
            if ($v->getMatricula() === $matriculaSeleccionada) {
                $esSuVehiculo = true;
                break;
            }
        }

        if (!$esSuVehiculo) {
            echo json_encode(["exito" => false, "mensaje" => "El vehículo seleccionado no pertenece a tu cuenta."]);
            exit;
        }

        $fechaFormateada = str_replace("T", " ", trim($datos['fecha_hora']));

        $cita = new Cita();
        $cita->setMatricula($matriculaSeleccionada);
        $cita->setFechaHora($fechaFormateada);
        $cita->setEstado("pendiente");

        $cita->crear();
        echo json_encode(["exito" => true, "mensaje" => "Cita solicitada correctamente."]);
    }

    elseif ($metodo === 'PUT') {
        $datos = json_decode(file_get_contents("php://input"), true);

        if (!$datos || empty($datos['id_cita']) || empty($datos['matricula']) || empty($datos['fecha_hora'])) {
            echo json_encode(["exito" => false, "mensaje" => "Faltan datos para modificar la cita."]);
            exit;
        }

        $fechaFormateada = str_replace("T", " ", trim($datos['fecha_hora']));

        $cita = new Cita();
        $cita->setIdCita($datos['id_cita']);
        $cita->setMatricula(strtoupper(trim($datos['matricula'])));
        $cita->setFechaHora($fechaFormateada);

        $cita->actualizarCita();
        echo json_encode(["exito" => true, "mensaje" => "Cita modificada correctamente."]);
    }

    elseif ($metodo === 'DELETE') {
        $datos = json_decode(file_get_contents("php://input"), true);

        if (!$datos || empty($datos['id_cita'])) {
            echo json_encode(["exito" => false, "mensaje" => "Falta el ID de la cita."]);
            exit;
        }

        $cita = new Cita();
        $cita->setIdCita($datos['id_cita']);
        $cita->borrar();

        echo json_encode(["exito" => true, "mensaje" => "Cita cancelada correctamente."]);
    }

} catch (Exception $e) {
    echo json_encode(["exito" => false, "mensaje" => "Error al procesar las citas: " . $e->getMessage()]);
}
?>