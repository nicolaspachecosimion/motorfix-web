<?php
header("Content-Type: application/json");
session_start();

require_once '../model/Conexion.php';
require_once '../model/Cita.php';

if (!isset($_SESSION['id_usuario']) || !isset($_SESSION['rol']) || $_SESSION['rol'] !== 'admin') {
    http_response_code(403);
    echo json_encode(["exito" => false, "mensaje" => "Acceso denegado. Se requiere rol de administrador."]);
    exit;
}

try {
    $metodo = $_SERVER['REQUEST_METHOD'];

    // 1. Listar todas las citas con el DNI del cliente (GET)
    if ($metodo === 'GET') {
        $conexion = Conexion::getInstancia();
        $sql = "SELECT c.id_cita, c.fecha_hora, c.estado, c.matricula, v.dni_cliente 
                FROM Cita c 
                INNER JOIN Vehiculo v ON c.matricula = v.matricula 
                ORDER BY c.id_cita ASC";
        $stmt = $conexion->query($sql);
        $filas = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $resultado = [];
        foreach ($filas as $f) {
            $resultado[] = [
                "id_cita" => $f['id_cita'],
                "matricula" => $f['matricula'],
                "dni_cliente" => $f['dni_cliente'],
                "fecha_hora" => $f['fecha_hora'],
                "estado" => $f['estado']
            ];
        }

        echo json_encode(["exito" => true, "citas" => $resultado]);
    }

    // 2. Modificar fecha/hora o estado de una cita (PUT)
    elseif ($metodo === 'PUT') {
        $datos = json_decode(file_get_contents("php://input"), true);

        if (!$datos || empty($datos['id_cita']) || empty($datos['fecha_hora']) || empty($datos['estado'])) {
            echo json_encode(["exito" => false, "mensaje" => "Faltan datos obligatorios para actualizar la cita."]);
            exit;
        }

        $cita = new Cita();
        $cita->setIdCita($datos['id_cita']);
        $cita->setFechaHora(trim($datos['fecha_hora']));
        $cita->setEstado(trim($datos['estado']));

        $cita->actualizarPorAdmin();
        echo json_encode(["exito" => true, "mensaje" => "Cita actualizada correctamente."]);
    }

    // 3. Eliminar cita (DELETE)
    elseif ($metodo === 'DELETE') {
        $datos = json_decode(file_get_contents("php://input"), true);

        if (!$datos || empty($datos['id_cita'])) {
            echo json_encode(["exito" => false, "mensaje" => "Falta el ID de la cita a eliminar."]);
            exit;
        }

        $cita = new Cita();
        $cita->setIdCita($datos['id_cita']);
        $cita->borrar();

        echo json_encode(["exito" => true, "mensaje" => "Cita eliminada correctamente."]);
    }

} catch (Exception $e) {
    echo json_encode(["exito" => false, "mensaje" => "Error del servidor: " . $e->getMessage()]);
}
?>