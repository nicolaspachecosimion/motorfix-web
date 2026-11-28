// Se ejecuta automáticamente al abrir panel_cliente.html
function iniciarPanel() {
    cargarVehiculos();
    cargarCitas();
}

// 1. Cargar vehículos del cliente en la tabla y en el desplegable
function cargarVehiculos() {
    fetch("../backend/api/api_vehiculos.php")
        .then((response) => response.json())
        .catch((error) => console.error("Error:", error))
        .then(function (respuesta) {
            if (!respuesta) return;

            if (!respuesta.exito) {
                window.location.href = "login.html";
                return;
            }

            var tabla = document.getElementById("tabla-vehiculos");
            var select = document.getElementById("select-matricula");

            tabla.innerHTML = "";
            select.innerHTML = '<option value="">Selecciona un vehículo...</option>';

            var lista = respuesta.vehiculos;

            if (lista.length === 0) {
                tabla.innerHTML = '<tr><td colspan="4">Aún no tienes vehículos registrados.</td></tr>';
                return;
            }

            for (var i = 0; i < lista.length; i++) {
                var coche = lista[i];

                tabla.innerHTML +=
                    "<tr>" +
                        "<td>" + coche.matricula + "</td>" +
                        "<td>" + coche.marca + "</td>" +
                        "<td>" + coche.modelo + "</td>" +
                        "<td>" +
                            '<button type="button" class="btn-secundario" onclick="eliminarVehiculo(\'' + coche.matricula + '\')">Eliminar</button>' +
                        "</td>" +
                    "</tr>";

                var opt = document.createElement("option");
                opt.value = coche.matricula;
                opt.innerHTML = coche.matricula + " - " + coche.marca + " " + coche.modelo;
                select.appendChild(opt);
            }
        });
}

// 2. Registrar un nuevo vehículo
function guardarVehiculo() {
    var datos = {
        matricula: document.getElementById("matricula").value,
        marca: document.getElementById("marca").value,
        modelo: document.getElementById("modelo").value
    };

    fetch("../backend/api/api_vehiculos.php", {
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
            document.getElementById("form-vehiculo").reset();
            cargarVehiculos();
        } else {
            alert("Error: " + respuesta.mensaje);
        }
    });
}

// 3. Eliminar un vehículo
function eliminarVehiculo(matricula) {
    if (!confirm("¿Seguro que quieres eliminar el vehículo " + matricula + "?")) {
        return;
    }

    var datos = {
        matricula: matricula
    };

    fetch("../backend/api/api_vehiculos.php", {
        method: "DELETE",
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
            cargarVehiculos();
        } else {
            alert("Error: " + respuesta.mensaje);
        }
    });
}

// 4. Cargar citas del cliente en la segunda tabla
function cargarCitas() {
    fetch("../backend/api/api_citas.php")
        .then((response) => response.json())
        .catch((error) => console.error("Error:", error))
        .then(function (respuesta) {
            if (!respuesta) return;

            if (!respuesta.exito) {
                window.location.href = "login.html";
                return;
            }

            var tabla = document.getElementById("tabla-citas");
            tabla.innerHTML = "";

            var lista = respuesta.citas;

            if (lista.length === 0) {
                tabla.innerHTML = '<tr><td colspan="4">Aún no tienes citas solicitadas.</td></tr>';
                return;
            }

            for (var i = 0; i < lista.length; i++) {
                var cita = lista[i];

                tabla.innerHTML +=
                    "<tr>" +
                        "<td>#" + cita.id_cita + "</td>" +
                        "<td>" + cita.vehiculo + "</td>" +
                        "<td>" + cita.fecha_hora + "</td>" +
                        "<td>" + cita.estado + "</td>" +
                    "</tr>";
            }
        });
}

// 5. Solicitar una nueva cita al taller
function solicitarCita() {
    var datos = {
        matricula: document.getElementById("select-matricula").value,
        fecha_hora: document.getElementById("fecha_hora").value
    };

    fetch("../backend/api/api_citas.php", {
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
            alert("Cita solicitada correctamente.");
            document.getElementById("form-cita").reset();
            cargarCitas();
        } else {
            alert("Error: " + respuesta.mensaje);
        }
    });
}