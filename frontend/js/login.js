async function iniciarSesion() {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const cajaError = document.getElementById("mensaje-error-login");

    cajaError.classList.add("oculto");
    cajaError.textContent = "";

    if (!email || !password) {
        cajaError.textContent = "Por favor, rellena tanto el correo como la contraseña.";
        cajaError.classList.remove("oculto");
        return;
    }

    try {
        const respuesta = await fetch("../backend/api/login.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });

        const data = await respuesta.json();

        if (data.exito) {
            localStorage.setItem("rol", data.rol);
            window.location.href = data.rol === "admin" ? "panel_admin.html" : "panel_cliente.html";
        } else {
            cajaError.textContent = data.mensaje || "No se pudo iniciar sesión.";
            cajaError.classList.remove("oculto");
        }
    } catch (error) {
        cajaError.textContent = "Error de conexión con el servidor.";
        cajaError.classList.remove("oculto");
    }
}