async function iniciarSesion() {
    var email = document.getElementById("email").value.trim();
    var password = document.getElementById("password").value;
    var cajaError = document.getElementById("mensaje-error-login");

    // Limpiar error anterior
    cajaError.classList.add("oculto");
    cajaError.textContent = "";

    if (email === "" || password === "") {
        cajaError.textContent = "Por favor, rellena tanto el correo como la contraseña.";
        cajaError.classList.remove("oculto");
        return;
    }

    var datos = {
        email: email,
        password: password
    };

    try {
        var response = await fetch("../backend/api/login.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(datos)
        });

        var data = await response.json();

        if (data.exito) {
            localStorage.setItem("rol", data.rol);
            if (data.rol === "admin") {
                window.location.href = "panel_admin.html";
            } else {
                window.location.href = "panel_cliente.html";
            }
        } else {
            cajaError.textContent = data.mensaje;
            cajaError.classList.remove("oculto");
        }
    } catch (error) {
        console.error("Error:", error);
        cajaError.textContent = "Error de conexión con el servidor.";
        cajaError.classList.remove("oculto");
    }
}