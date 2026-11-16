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
    // Seleccionamos el formulario de login por su ID
    const formLogin = document.getElementById("form-login");

    if (formLogin) {
        formLogin.addEventListener("submit", async (e) => {
            e.preventDefault(); 

            const datosLogin = {
                email: document.getElementById("email").value,
                password: document.getElementById("password").value
            };

            try {
                const peticion = await fetch("../backend/api/login.php", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(datosLogin)
                });

                const respuesta = await peticion.json();

                if (respuesta.exito) {
                    // Guardamos el rol en el navegador para usarlo en la interfaz
                    localStorage.setItem("rol", respuesta.rol);
                    
                    alert("¡Bienvenido a MotorFix!");
                    
                    // Redirección dinámica según si es el admin o un cliente normal
                    if (respuesta.rol === 'admin') {
                        window.location.href = "panel_admin.html";
                    } else {
                        window.location.href = "panel_cliente.html";
                    }
                } else {
                    alert("Error: " + respuesta.mensaje);
                }
            } catch (error) {
                console.error("Fallo de conexión:", error);
                alert("Error crítico al intentar conectar con el servidor.");
            }
        });
    }
});