<?php
class Conexion {
    private static $conexion = null;

    private function __construct() {}

    public static function getInstancia() {
        if (self::$conexion == null) {
            $env = parse_ini_file(__DIR__ . '/../../.env');
            
            if (!$env) {
                die("Error: No se pudo cargar el archivo .env");
            }

            $host = $env['DB_HOST'];
            $port = $env['DB_PORT'];
            $db   = $env['DB_NAME'];
            $user = $env['DB_USER'];
            $pass = $env['DB_PASS'];

            $dsn = "mysql:host=$host;port=$port;dbname=$db;charset=utf8mb4";
            
            try {
                self::$conexion = new PDO($dsn, $user, $pass);
                self::$conexion->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
                self::$conexion->setAttribute(PDO::ATTR_EMULATE_PREPARES, false);
            } catch(PDOException $e) {
                die("Error de conexión: " . $e->getMessage());
            }
        }
        return self::$conexion;
    }
}
?>