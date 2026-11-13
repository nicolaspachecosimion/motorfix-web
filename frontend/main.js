document.addEventListener("DOMContentLoaded", () => {
    // Seleccionamos el formulario de registro por su ID
    const formRegistro = document.getElementById("form-registro");

    if (formRegistro) {
        formRegistro.addEventListener("submit", async (e) => {
            e.preventDefault(); // Evita que la página web recargue por defecto

            // Recogemos los valores exactos que el usuario ha escrito en los inputs
            const datosUsuario = {
                nombre: document.getElementById("nombre").value,
                dni: document.getElementById("dni").value,
                telefono: document.getElementById("telefono").value,
                email: document.getElementById("email").value,
                password: document.getElementById("password").value
            };

            try {
                // Hacemos la petición HTTP al endpoint
                const peticion = await fetch("../backend/api/registro.php", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(datosUsuario)
                });

                // Recibimos y leemos la respuesta del backend
                const respuesta = await peticion.json();

                if (respuesta.exito) {
                    alert("¡Cuenta creada correctamente! Redirigiendo al Login...");
                    window.location.href = "login.html"; // Redirigimos al usuario para que entre
                } else {
                    alert("Error en el registro: " + respuesta.mensaje);
                }
            } catch (error) {
                console.error("Fallo de conexión:", error);
                alert("Error crítico al intentar conectar con el servidor.");
            }
        });
    }
});