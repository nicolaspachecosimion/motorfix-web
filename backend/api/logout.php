<?php
// backend/api/logout.php
header("Content-Type: application/json");
session_start();

// Vaciamos el array de sesión y destruimos la sesión en el servidor
$_SESSION = [];
session_destroy();

echo json_encode([
    "exito" => true,
    "mensaje" => "Sesión cerrada correctamente."
]);
?>