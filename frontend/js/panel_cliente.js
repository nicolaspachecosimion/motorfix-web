document.addEventListener("DOMContentLoaded", () => {
    const formVehiculo = document.getElementById("form-vehiculo");
    const tablaVehiculos = document.getElementById("tabla-vehiculos");
    const selectMatricula = document.getElementById("select-matricula");

    // 1. Función para cargar vehículos en la tabla y en el desplegable de citas
    async function cargarVehiculos() {
        try {
            const peticion = await fetch("../backend/api/api_vehiculos.php");
            
            if (peticion.status === 401) {
                window.location.href = "login.html";
                return;
            }

            const respuesta = await peticion.json();

            if (respuesta.exito) {
                tablaVehiculos.innerHTML = "";
                selectMatricula.innerHTML = '<option value="">Selecciona un vehículo...</option>';

                if (respuesta.vehiculos.length === 0) {
                    tablaVehiculos.innerHTML = '<tr><td colspan="4">Aún no tienes vehículos registrados.</td></tr>';
                    return;
                }

                respuesta.vehiculos.forEach((v) => {
                    // Pintar fila en la tabla
                    const fila = document.createElement("tr");
                    fila.innerHTML = `
                        <td>${v.matricula}</td>
                        <td>${v.marca}</td>
                        <td>${v.modelo}</td>
                        <td>
                            <button type="button" class="btn-secundario btn-eliminar" data-matricula="${v.matricula}">
                                Eliminar
                            </button>
                        </td>
                    `;
                    tablaVehiculos.appendChild(fila);

                    // Añadir opción al <select> de citas
                    const opcion = document.createElement("option");
                    opcion.value = v.matricula;
                    opcion.textContent = `${v.matricula} - ${v.marca} ${v.modelo}`;
                    selectMatricula.appendChild(opcion);
                });
            }
        } catch (error) {
            console.error("Error al cargar vehículos:", error);
        }
    }

    // 2. Registrar un nuevo vehículo (POST)
    if (formVehiculo) {
        formVehiculo.addEventListener("submit", async (e) => {
            e.preventDefault();

            const datosVehiculo = {
                matricula: document.getElementById("matricula").value,
                marca: document.getElementById("marca").value,
                modelo: document.getElementById("modelo").value
            };

            try {
                const peticion = await fetch("../backend/api/api_vehiculos.php", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(datosVehiculo)
                });

                const respuesta = await peticion.json();

                if (respuesta.exito) {
                    formVehiculo.reset();
                    cargarVehiculos();
                } else {
                    alert("Error: " + respuesta.mensaje);
                }
            } catch (error) {
                console.error("Fallo al registrar vehículo:", error);
            }
        });
    }

    // 3. Eliminar un vehículo al pulsar su botón (DELETE)
    if (tablaVehiculos) {
        tablaVehiculos.addEventListener("click", async (e) => {
            if (e.target.classList.contains("btn-eliminar")) {
                const matricula = e.target.dataset.matricula;

                if (!confirm(`¿Seguro que quieres eliminar el vehículo ${matricula}?`)) {
                    return;
                }

                try {
                    const peticion = await fetch("../backend/api/api_vehiculos.php", {
                        method: "DELETE",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ matricula })
                    });

                    const respuesta = await peticion.json();

                    if (respuesta.exito) {
                        cargarVehiculos();
                    } else {
                        alert("Error: " + respuesta.mensaje);
                    }
                } catch (error) {
                    console.error("Fallo al eliminar vehículo:", error);
                }
            }
        });
    }

    // Ejecutar carga inicial al entrar al panel
    cargarVehiculos();
});