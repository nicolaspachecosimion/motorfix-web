var REGISTROS_POR_PAGINA = 5;

// Variables de estado para Citas
var todasCitasAdmin = [];
var citasAdminFiltradas = [];
var paginaAdminCitas = 1;
var idCitaSeleccionada = null;

// Variables de estado para Vehículos
var todosVehiculosAdmin = [];
var vehiculosAdminFiltrados = [];
var paginaAdminVehiculos = 1;
var matriculaVehiculoSeleccionado = null;

function iniciarPanelAdmin() {
    if (localStorage.getItem("rol") !== "admin") {
        window.location.href = "login.html";
        return;
    }

    cargarCitasAdmin();
    cargarVehiculosAdmin();
}

// ==========================================
// 1. GESTIÓN GLOBAL DE CITAS
// ==========================================

async function cargarCitasAdmin() {
    try {
        var response = await fetch("../backend/api/api_admin_citas.php");
        var respuesta = await response.json();

        if (!respuesta || !respuesta.exito) {
            window.location.href = "login.html";
            return;
        }

        todasCitasAdmin = respuesta.citas;
        filtrarCitasAdmin();
    } catch (error) {
        console.error("Error:", error);
    }
}

function filtrarCitasAdmin() {
    var texto = document.getElementById("buscador-admin-citas").value.toLowerCase().trim();
    var dniFiltro = document.getElementById("filtro-dni-citas").value.toLowerCase().trim();
    var criterioOrden = document.getElementById("orden-admin-citas").value;
    citasAdminFiltradas = [];

    for (var i = 0; i < todasCitasAdmin.length; i++) {
        var c = todasCitasAdmin[i];

        // Comprobar filtro específico de DNI
        var coincideDni = true;
        if (dniFiltro !== "") {
            coincideDni = c.dni_cliente.toLowerCase().indexOf(dniFiltro) !== -1;
        }

        // Comprobar buscador general
        var coincideId = String(c.id_cita).indexOf(texto) !== -1;
        var coincideMatricula = c.matricula.toLowerCase().indexOf(texto) !== -1;
        var coincideFecha = c.fecha_hora.toLowerCase().indexOf(texto) !== -1;
        var coincideEstado = c.estado.toLowerCase().indexOf(texto) !== -1;

        if (coincideDni && (coincideId || coincideMatricula || coincideFecha || coincideEstado)) {
            citasAdminFiltradas.push(c);
        }
    }

    // Ordenar usando intercambio clásico
    for (var i = 0; i < citasAdminFiltradas.length - 1; i++) {
        for (var j = i + 1; j < citasAdminFiltradas.length; j++) {
            var debeCambiar = false;

            if (criterioOrden === "anadido") {
                if (Number(citasAdminFiltradas[i].id_cita) > Number(citasAdminFiltradas[j].id_cita)) {
                    debeCambiar = true;
                }
            } else if (criterioOrden === "fecha") {
                if (citasAdminFiltradas[i].fecha_hora > citasAdminFiltradas[j].fecha_hora) {
                    debeCambiar = true;
                }
            } else if (criterioOrden === "matricula") {
                if (citasAdminFiltradas[i].matricula.toLowerCase() > citasAdminFiltradas[j].matricula.toLowerCase()) {
                    debeCambiar = true;
                }
            }

            if (debeCambiar) {
                var aux = citasAdminFiltradas[i];
                citasAdminFiltradas[i] = citasAdminFiltradas[j];
                citasAdminFiltradas[j] = aux;
            }
        }
    }

    paginaAdminCitas = 1;
    mostrarTablaCitasAdmin();
}

function mostrarTablaCitasAdmin() {
    var tabla = document.getElementById("tabla-admin-citas");
    tabla.innerHTML = "";

    if (citasAdminFiltradas.length === 0) {
        tabla.innerHTML = '<tr><td colspan="6">No se encontraron citas con esos filtros.</td></tr>';
        document.getElementById("paginacion-admin-citas").innerHTML = "";
        return;
    }

    var inicio = (paginaAdminCitas - 1) * REGISTROS_POR_PAGINA;
    var fin = inicio + REGISTROS_POR_PAGINA;
    if (fin > citasAdminFiltradas.length) {
        fin = citasAdminFiltradas.length;
    }

    for (var i = inicio; i < fin; i++) {
        var cita = citasAdminFiltradas[i];
        tabla.innerHTML +=
            "<tr>" +
                "<td>#" + cita.id_cita + "</td>" +
                "<td>" + cita.dni_cliente + "</td>" +
                "<td>" + cita.matricula + "</td>" +
                "<td>" + cita.fecha_hora + "</td>" +
                "<td>" + cita.estado + "</td>" +
                '<td class="acciones-celda">' +
                    '<button type="button" class="btn-secundario" onclick="prepararGestionCita(' + cita.id_cita + ', \'' + cita.matricula + '\', \'' + cita.fecha_hora + '\', \'' + cita.estado + '\')">Gestionar</button>' +
                    '<button type="button" class="btn-secundario" onclick="eliminarCitaAdmin(' + cita.id_cita + ')">Eliminar</button>' +
                "</td>" +
            "</tr>";
    }

    mostrarPaginacionAdmin();
}

function mostrarPaginacionAdmin() {
    var contenedor = document.getElementById("paginacion-admin-citas");
    var totalPaginas = Math.ceil(citasAdminFiltradas.length / REGISTROS_POR_PAGINA);

    if (totalPaginas <= 1) {
        contenedor.innerHTML = "";
        return;
    }

    var deshabilitarAnterior = "";
    if (paginaAdminCitas === 1) {
        deshabilitarAnterior = "disabled";
    }

    var deshabilitarSiguiente = "";
    if (paginaAdminCitas === totalPaginas) {
        deshabilitarSiguiente = "disabled";
    }

    contenedor.innerHTML =
        '<button type="button" class="btn-paginacion" onclick="cambiarPaginaAdmin(' + (paginaAdminCitas - 1) + ')" ' + deshabilitarAnterior + '>Anterior</button>' +
        '<span>Página ' + paginaAdminCitas + ' de ' + totalPaginas + '</span>' +
        '<button type="button" class="btn-paginacion" onclick="cambiarPaginaAdmin(' + (paginaAdminCitas + 1) + ')" ' + deshabilitarSiguiente + '>Siguiente</button>';
}

function cambiarPaginaAdmin(nuevaPagina) {
    paginaAdminCitas = nuevaPagina;
    mostrarTablaCitasAdmin();
}

function prepararGestionCita(idCita, matricula, fechaHora, estado) {
    idCitaSeleccionada = idCita;
    document.getElementById("admin-id-cita").value = "#" + idCita;
    document.getElementById("admin-matricula").value = matricula;

    var partes = fechaHora.split(" ");
    if (partes.length >= 2) {
        document.getElementById("admin-fecha").value = partes[0];
        document.getElementById("admin-hora").value = partes[1].substring(0, 5);
    }

    document.getElementById("admin-estado").value = estado.toLowerCase();
    document.getElementById("form-editar-cita").classList.remove("oculto");
}

function cancelarEdicionAdmin() {
    idCitaSeleccionada = null;
    document.getElementById("form-editar-cita").reset();
    document.getElementById("form-editar-cita").classList.add("oculto");
}

async function guardarCambiosCita() {
    if (idCitaSeleccionada === null) {
        return;
    }

    var fecha = document.getElementById("admin-fecha").value;
    var hora = document.getElementById("admin-hora").value;
    var estado = document.getElementById("admin-estado").value;

    if (fecha === "" || hora === "" || estado === "") {
        alert("Rellena fecha, hora y estado.");
        return;
    }

    var datos = {
        id_cita: idCitaSeleccionada,
        fecha_hora: fecha + " " + hora + ":00",
        estado: estado
    };

    try {
        var response = await fetch("../backend/api/api_admin_citas.php", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(datos)
        });

        var respuesta = await response.json();

        if (respuesta.exito) {
            cancelarEdicionAdmin();
            cargarCitasAdmin();
        } else {
            alert("Error: " + respuesta.mensaje);
        }
    } catch (error) {
        console.error("Error:", error);
    }
}

async function eliminarCitaAdmin(idCita) {
    if (!confirm("¿Seguro que quieres eliminar la cita #" + idCita + "?")) {
        return;
    }

    try {
        var response = await fetch("../backend/api/api_admin_citas.php", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id_cita: idCita })
        });

        var respuesta = await response.json();

        if (respuesta.exito) {
            if (idCitaSeleccionada === idCita) {
                cancelarEdicionAdmin();
            }
            cargarCitasAdmin();
        } else {
            alert("Error: " + respuesta.mensaje);
        }
    } catch (error) {
        console.error("Error:", error);
    }
}

// ==========================================
// 2. GESTIÓN GLOBAL DE VEHÍCULOS
// ==========================================

async function cargarVehiculosAdmin() {
    try {
        var response = await fetch("../backend/api/api_admin_vehiculos.php");
        var respuesta = await response.json();

        if (!respuesta || !respuesta.exito) {
            return;
        }

        todosVehiculosAdmin = respuesta.vehiculos;
        filtrarVehiculosAdmin();
    } catch (error) {
        console.error("Error:", error);
    }
}

function filtrarVehiculosAdmin() {
    var texto = document.getElementById("buscador-admin-vehiculos").value.toLowerCase().trim();
    vehiculosAdminFiltrados = [];

    for (var i = 0; i < todosVehiculosAdmin.length; i++) {
        var v = todosVehiculosAdmin[i];
        var nombreCliente = v.nombre_cliente ? v.nombre_cliente.toLowerCase() : "";

        var coincideMatricula = v.matricula.toLowerCase().indexOf(texto) !== -1;
        var coincideDni = v.dni_cliente.toLowerCase().indexOf(texto) !== -1;
        var coincideNombre = nombreCliente.indexOf(texto) !== -1;
        var coincideMarca = v.marca.toLowerCase().indexOf(texto) !== -1;
        var coincideModelo = v.modelo.toLowerCase().indexOf(texto) !== -1;

        if (coincideMatricula || coincideDni || coincideNombre || coincideMarca || coincideModelo) {
            vehiculosAdminFiltrados.push(v);
        }
    }

    paginaAdminVehiculos = 1;
    mostrarTablaVehiculosAdmin();
}

function mostrarTablaVehiculosAdmin() {
    var tabla = document.getElementById("tabla-admin-vehiculos");
    tabla.innerHTML = "";

    if (vehiculosAdminFiltrados.length === 0) {
        tabla.innerHTML = '<tr><td colspan="6">No se encontraron vehículos.</td></tr>';
        document.getElementById("paginacion-admin-vehiculos").innerHTML = "";
        return;
    }

    var inicio = (paginaAdminVehiculos - 1) * REGISTROS_POR_PAGINA;
    var fin = inicio + REGISTROS_POR_PAGINA;
    if (fin > vehiculosAdminFiltrados.length) {
        fin = vehiculosAdminFiltrados.length;
    }

    for (var i = inicio; i < fin; i++) {
        var v = vehiculosAdminFiltrados[i];
        var propietario = v.nombre_cliente ? v.nombre_cliente : "Sin nombre";

        tabla.innerHTML +=
            "<tr>" +
                "<td>" + v.matricula + "</td>" +
                "<td>" + v.dni_cliente + "</td>" +
                "<td>" + propietario + "</td>" +
                "<td>" + v.marca + "</td>" +
                "<td>" + v.modelo + "</td>" +
                '<td class="acciones-celda">' +
                    '<button type="button" class="btn-secundario" onclick="prepararEdicionVehiculoAdmin(\'' + v.matricula + '\', \'' + v.dni_cliente + '\', \'' + v.marca + '\', \'' + v.modelo + '\')">Modificar</button>' +
                    '<button type="button" class="btn-secundario" onclick="eliminarVehiculoAdmin(\'' + v.matricula + '\')">Eliminar</button>' +
                "</td>" +
            "</tr>";
    }

    mostrarPaginacionVehiculosAdmin();
}

function mostrarPaginacionVehiculosAdmin() {
    var contenedor = document.getElementById("paginacion-admin-vehiculos");
    var totalPaginas = Math.ceil(vehiculosAdminFiltrados.length / REGISTROS_POR_PAGINA);

    if (totalPaginas <= 1) {
        contenedor.innerHTML = "";
        return;
    }

    var deshabilitarAnterior = "";
    if (paginaAdminVehiculos === 1) {
        deshabilitarAnterior = "disabled";
    }

    var deshabilitarSiguiente = "";
    if (paginaAdminVehiculos === totalPaginas) {
        deshabilitarSiguiente = "disabled";
    }

    contenedor.innerHTML =
        '<button type="button" class="btn-paginacion" onclick="cambiarPaginaVehiculosAdmin(' + (paginaAdminVehiculos - 1) + ')" ' + deshabilitarAnterior + '>Anterior</button>' +
        '<span>Página ' + paginaAdminVehiculos + ' de ' + totalPaginas + '</span>' +
        '<button type="button" class="btn-paginacion" onclick="cambiarPaginaVehiculosAdmin(' + (paginaAdminVehiculos + 1) + ')" ' + deshabilitarSiguiente + '>Siguiente</button>';
}

function cambiarPaginaVehiculosAdmin(nuevaPagina) {
    paginaAdminVehiculos = nuevaPagina;
    mostrarTablaVehiculosAdmin();
}

function prepararEdicionVehiculoAdmin(matricula, dni, marca, modelo) {
    matriculaVehiculoSeleccionado = matricula;
    document.getElementById("admin-veh-matricula").value = matricula;
    document.getElementById("admin-veh-dni").value = dni;
    document.getElementById("admin-veh-marca").value = marca;
    document.getElementById("admin-veh-modelo").value = modelo;

    document.getElementById("form-editar-vehiculo-admin").classList.remove("oculto");
}

function cancelarEdicionVehiculoAdmin() {
    matriculaVehiculoSeleccionado = null;
    document.getElementById("form-editar-vehiculo-admin").reset();
    document.getElementById("form-editar-vehiculo-admin").classList.add("oculto");
}

async function guardarCambiosVehiculoAdmin() {
    if (matriculaVehiculoSeleccionado === null) {
        return;
    }

    var datos = {
        matricula: matriculaVehiculoSeleccionado,
        dni_cliente: document.getElementById("admin-veh-dni").value,
        marca: document.getElementById("admin-veh-marca").value,
        modelo: document.getElementById("admin-veh-modelo").value
    };

    if (datos.dni_cliente.trim() === "" || datos.marca.trim() === "" || datos.modelo.trim() === "") {
        alert("Todos los campos son obligatorios.");
        return;
    }

    try {
        var response = await fetch("../backend/api/api_admin_vehiculos.php", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(datos)
        });

        var respuesta = await response.json();

        if (respuesta.exito) {
            cancelarEdicionVehiculoAdmin();
            cargarVehiculosAdmin();
            cargarCitasAdmin();
        } else {
            alert("Error: " + respuesta.mensaje);
        }
    } catch (error) {
        console.error("Error:", error);
    }
}

async function eliminarVehiculoAdmin(matricula) {
    if (!confirm("¿Seguro que quieres eliminar el vehículo " + matricula + "? También se eliminarán sus citas si tiene restricción en cascada.")) {
        return;
    }

    try {
        var response = await fetch("../backend/api/api_admin_vehiculos.php", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ matricula: matricula })
        });

        var respuesta = await response.json();

        if (respuesta.exito) {
            if (matriculaVehiculoSeleccionado === matricula) {
                cancelarEdicionVehiculoAdmin();
            }
            cargarVehiculosAdmin();
            cargarCitasAdmin();
        } else {
            alert("Error: " + respuesta.mensaje);
        }
    } catch (error) {
        console.error("Error:", error);
    }
}


// CERRAR SESIÓN

async function cerrarSesion() {
    try {
        var response = await fetch("../backend/api/logout.php");
        await response.json();
        localStorage.removeItem("rol");
        window.location.href = "login.html";
    } catch (error) {
        console.error("Error:", error);
    }
}