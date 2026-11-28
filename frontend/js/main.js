// Función que se ejecuta al pulsar el botón "Crear Cuenta" en registro.html
function registrarCliente() {
    // 1. Recogemos los valores de los inputs por su ID
    var datos = {
        nombre: document.getElementById("nombre").value,
        dni: document.getElementById("dni").value,
        telefono: document.getElementById("telefono").value,
        email: document.getElementById("email").value,
        password: document.getElementById("password").value
    };

    // 2. Enviamos la petición AJAX con fetch() al servicio web PHP
    fetch("../backend/api/registro.php", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(datos) // Convertimos el objeto JS a texto JSON
    })
    .then((response) => response.json()) // Primer then: pasamos la respuesta a objeto JSON
    .catch((error) => console.error("Error:", error)) // Si falla la red, entra aquí
    .then(function (respuesta) { // Segundo then: trabajamos con los datos devueltos por PHP
        if (!respuesta) return;

        if (respuesta.exito) {
            alert("¡Cuenta creada correctamente!");
            window.location.href = "login.html";
        } else {
            alert("Error: " + respuesta.mensaje);
        }
    });
}

// Función que se ejecuta al pulsar el botón "Acceder al Taller" en login.html
function iniciarSesion() {
    var datos = {
        email: document.getElementById("email").value,
        password: document.getElementById("password").value
    };

    fetch("../backend/api/login.php", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(datos)
    })
    .then((response) => response.json())
    .catch((error) => console.error("Error:", error))
    .then(function (respuesta) {
        if (!respuesta) return;

        if (respuesta.exito) {
            // Guardamos el rol en localStorage (almacenamiento local del navegador)
            localStorage.setItem("rol", respuesta.rol);
            alert("¡Bienvenido a MotorFix!");

            if (respuesta.rol === "admin") {
                window.location.href = "panel_admin.html";
            } else {
                window.location.href = "panel_cliente.html";
            }
        } else {
            alert("Error: " + respuesta.mensaje);
        }
    });
}