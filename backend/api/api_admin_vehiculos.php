<?php
header("Content-Type: application/json");
session_start();

require_once '../model/Conexion.php';
require_once '../model/Vehiculo.php';

if (!isset($_SESSION['id_usuario']) || !isset($_SESSION['rol']) || $_SESSION['rol'] !== 'admin') {
    http_response_code(403);
    echo json_encode(["exito" => false, "mensaje" => "Acceso denegado. Se requiere rol de administrador."]);
    exit;
}

try {
    $metodo = $_SERVER['REQUEST_METHOD'];

    // 1. Listar todos los vehículos con el nombre del cliente (GET)
    if ($metodo === 'GET') {
        $conexion = Conexion::getInstancia();
        $sql = "SELECT v.matricula, v.marca, v.modelo, v.dni_cliente, c.nombre 
                FROM Vehiculo v 
                LEFT JOIN Cliente c ON v.dni_cliente = c.dni 
                ORDER BY v.matricula ASC";
        $stmt = $conexion->query($sql);
        $filas = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $resultado = [];
        foreach ($filas as $f) {
            $resultado[] = [
                "matricula" => $f['matricula'],
                "marca" => $f['marca'],
                "modelo" => $f['modelo'],
                "dni_cliente" => $f['dni_cliente'],
                "nombre_cliente" => $f['nombre']
            ];
        }

        echo json_encode(["exito" => true, "vehiculos" => $resultado]);
    }

    // 2. Modificar vehículo (PUT)
    elseif ($metodo === 'PUT') {
        $datos = json_decode(file_get_contents("php://input"), true);

        if (!$datos || empty($datos['matricula']) || empty($datos['marca']) || empty($datos['modelo']) || empty($datos['dni_cliente'])) {
            echo json_encode(["exito" => false, "mensaje" => "Todos los campos del vehículo son obligatorios."]);
            exit;
        }

        $vehiculo = new Vehiculo();
        $vehiculo->setMatricula(strtoupper(trim($datos['matricula'])));
        $vehiculo->setMarca(trim($datos['marca']));
        $vehiculo->setModelo(trim($datos['modelo']));
        $vehiculo->setDniCliente(strtoupper(trim($datos['dni_cliente'])));

        $vehiculo->actualizar();
        echo json_encode(["exito" => true, "mensaje" => "Vehículo actualizado correctamente."]);
    }

    // 3. Eliminar vehículo (DELETE)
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
        echo json_encode(["exito" => false, "mensaje" => "El DNI indicado no existe en la tabla de clientes."]);
    } else {
        echo json_encode(["exito" => false, "mensaje" => "Error de base de datos: " . $e->getMessage()]);
    }
}
?>