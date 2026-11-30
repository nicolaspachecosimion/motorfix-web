var REGISTROS_POR_PAGINA = 5;

// Variables globales para guardar las listas en memoria
var todosVehiculos = [];
var vehiculosFiltrados = [];
var paginaVehiculos = 1;
var matriculaEnEdicion = null;

var todasCitas = [];
var citasFiltradas = [];
var paginaCitas = 1;

function iniciarPanel() {
    var hoy = new Date().toISOString().split("T")[0];
    document.getElementById("fecha_cita").setAttribute("min", hoy);

    cargarVehiculos();
    cargarCitas();
    cargarFacturasCliente();
}

// ==========================================
// 1. GESTIÓN DE VEHÍCULOS
// ==========================================

async function cargarVehiculos() {
    try {
        var response = await fetch("../backend/api/api_vehiculos.php");
        var respuesta = await response.json();

        if (!respuesta || !respuesta.exito) {
            window.location.href = "login.html";
            return;
        }

        todosVehiculos = respuesta.vehiculos;
        actualizarSelectVehiculos();
        filtrarVehiculos();
    } catch (error) {
        console.error("Error:", error);
    }
}

function actualizarSelectVehiculos() {
    var select = document.getElementById("select-matricula");
    select.innerHTML = '<option value="">Selecciona un vehículo...</option>';

    for (var i = 0; i < todosVehiculos.length; i++) {
        var coche = todosVehiculos[i];
        var opt = document.createElement("option");
        opt.value = coche.matricula;
        opt.textContent = coche.matricula + " - " + coche.marca + " " + coche.modelo;
        select.appendChild(opt);
    }
}

function filtrarVehiculos() {
    var texto = document.getElementById("buscador-vehiculos").value.toLowerCase().trim();
    vehiculosFiltrados = [];

    for (var i = 0; i < todosVehiculos.length; i++) {
        var v = todosVehiculos[i];
        var coincideMatricula = v.matricula.toLowerCase().indexOf(texto) !== -1;
        var coincideMarca = v.marca.toLowerCase().indexOf(texto) !== -1;
        var coincideModelo = v.modelo.toLowerCase().indexOf(texto) !== -1;

        if (coincideMatricula || coincideMarca || coincideModelo) {
            vehiculosFiltrados.push(v);
        }
    }

    paginaVehiculos = 1;
    mostrarTablaVehiculos();
}

function mostrarTablaVehiculos() {
    var tabla = document.getElementById("tabla-vehiculos");
    tabla.innerHTML = "";

    if (vehiculosFiltrados.length === 0) {
        tabla.innerHTML = '<tr><td colspan="4">No se encontraron vehículos.</td></tr>';
        document.getElementById("paginacion-vehiculos").innerHTML = "";
        return;
    }

    var inicio = (paginaVehiculos - 1) * REGISTROS_POR_PAGINA;
    var fin = inicio + REGISTROS_POR_PAGINA;
    if (fin > vehiculosFiltrados.length) {
        fin = vehiculosFiltrados.length;
    }

    for (var i = inicio; i < fin; i++) {
        var coche = vehiculosFiltrados[i];
        tabla.innerHTML +=
            "<tr>" +
                "<td>" + coche.matricula + "</td>" +
                "<td>" + coche.marca + "</td>" +
                "<td>" + coche.modelo + "</td>" +
                '<td class="acciones-celda">' +
                    '<button type="button" class="btn-secundario" onclick="prepararEdicionVehiculo(\'' + coche.matricula + '\', \'' + coche.marca + '\', \'' + coche.modelo + '\')">Modificar</button>' +
                    '<button type="button" class="btn-secundario" onclick="eliminarVehiculo(\'' + coche.matricula + '\')">Eliminar</button>' +
                "</td>" +
            "</tr>";
    }

    mostrarPaginacionVehiculos();
}

function mostrarPaginacionVehiculos() {
    var contenedor = document.getElementById("paginacion-vehiculos");
    var totalPaginas = Math.ceil(vehiculosFiltrados.length / REGISTROS_POR_PAGINA);

    if (totalPaginas <= 1) {
        contenedor.innerHTML = "";
        return;
    }

    var deshabilitarAnterior = paginaVehiculos === 1 ? "disabled" : "";
    var deshabilitarSiguiente = paginaVehiculos === totalPaginas ? "disabled" : "";

    contenedor.innerHTML =
        '<button type="button" class="btn-paginacion" onclick="cambiarPaginaVehiculos(' + (paginaVehiculos - 1) + ')" ' + deshabilitarAnterior + '>Anterior</button>' +
        '<span>Página ' + paginaVehiculos + ' de ' + totalPaginas + '</span>' +
        '<button type="button" class="btn-paginacion" onclick="cambiarPaginaVehiculos(' + (paginaVehiculos + 1) + ')" ' + deshabilitarSiguiente + '>Siguiente</button>';
}

function cambiarPaginaVehiculos(nuevaPagina) {
    paginaVehiculos = nuevaPagina;
    mostrarTablaVehiculos();
}

function prepararEdicionVehiculo(matricula, marca, modelo) {
    matriculaEnEdicion = matricula;
    var inputMatricula = document.getElementById("matricula");
    inputMatricula.value = matricula;
    inputMatricula.disabled = true;

    document.getElementById("marca").value = marca;
    document.getElementById("modelo").value = modelo;

    document.getElementById("btn-guardar-vehiculo").textContent = "Guardar Cambios";
    document.getElementById("btn-cancelar-vehiculo").classList.remove("oculto");
}

function cancelarEdicionVehiculo() {
    matriculaEnEdicion = null;
    document.getElementById("form-vehiculo").reset();
    document.getElementById("matricula").disabled = false;
    document.getElementById("btn-guardar-vehiculo").textContent = "Añadir Vehículo";
    document.getElementById("btn-cancelar-vehiculo").classList.add("oculto");
}

async function guardarVehiculo() {
    var datos = {
        matricula: document.getElementById("matricula").value,
        marca: document.getElementById("marca").value,
        modelo: document.getElementById("modelo").value
    };

    var metodo = matriculaEnEdicion !== null ? "PUT" : "POST";

    try {
        var response = await fetch("../backend/api/api_vehiculos.php", {
            method: metodo,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(datos)
        });

        var respuesta = await response.json();

        if (respuesta.exito) {
            cancelarEdicionVehiculo();
            cargarVehiculos();
            cargarCitas();
        } else {
            alert("Error: " + respuesta.mensaje);
        }
    } catch (error) {
        console.error("Error:", error);
    }
}

async function eliminarVehiculo(matricula) {
    if (!confirm("¿Seguro que quieres eliminar el vehículo " + matricula + "?")) {
        return;
    }

    try {
        var response = await fetch("../backend/api/api_vehiculos.php", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ matricula: matricula })
        });

        var respuesta = await response.json();

        if (respuesta.exito) {
            if (matriculaEnEdicion === matricula) {
                cancelarEdicionVehiculo();
            }
            cargarVehiculos();
        } else {
            alert("Error: " + respuesta.mensaje);
        }
    } catch (error) {
        console.error("Error:", error);
    }
}

// ==========================================
// 2. GESTIÓN DE CITAS
// ==========================================

async function cargarCitas() {
    try {
        var response = await fetch("../backend/api/api_citas.php");
        var respuesta = await response.json();

        if (!respuesta || !respuesta.exito) {
            return;
        }

        todasCitas = respuesta.citas;
        filtrarCitas();
    } catch (error) {
        console.error("Error:", error);
    }
}

function filtrarCitas() {
    var texto = document.getElementById("buscador-citas").value.toLowerCase().trim();
    var criterioOrden = document.getElementById("orden-citas").value;
    citasFiltradas = [];

    for (var i = 0; i < todasCitas.length; i++) {
        var c = todasCitas[i];
        var coincideVehiculo = c.vehiculo.toLowerCase().indexOf(texto) !== -1;
        var coincideFecha = c.fecha_hora.toLowerCase().indexOf(texto) !== -1;
        var coincideEstado = c.estado.toLowerCase().indexOf(texto) !== -1;
        var coincideId = String(c.id_cita).indexOf(texto) !== -1;

        if (coincideVehiculo || coincideFecha || coincideEstado || coincideId) {
            citasFiltradas.push(c);
        }
    }

    for (var i = 0; i < citasFiltradas.length - 1; i++) {
        for (var j = i + 1; j < citasFiltradas.length; j++) {
            var debeCambiar = false;

            if (criterioOrden === "anadido") {
                if (Number(citasFiltradas[i].id_cita) > Number(citasFiltradas[j].id_cita)) {
                    debeCambiar = true;
                }
            } else if (criterioOrden === "vehiculo") {
                if (citasFiltradas[i].vehiculo.toLowerCase() > citasFiltradas[j].vehiculo.toLowerCase()) {
                    debeCambiar = true;
                }
            }

            if (debeCambiar) {
                var aux = citasFiltradas[i];
                citasFiltradas[i] = citasFiltradas[j];
                citasFiltradas[j] = aux;
            }
        }
    }

    paginaCitas = 1;
    mostrarTablaCitas();
}

function mostrarTablaCitas() {
    var tabla = document.getElementById("tabla-citas");
    tabla.innerHTML = "";

    if (citasFiltradas.length === 0) {
        tabla.innerHTML = '<tr><td colspan="5">No hay citas registradas.</td></tr>';
        document.getElementById("paginacion-citas").innerHTML = "";
        return;
    }

    var inicio = (paginaCitas - 1) * REGISTROS_POR_PAGINA;
    var fin = inicio + REGISTROS_POR_PAGINA;
    if (fin > citasFiltradas.length) {
        fin = citasFiltradas.length;
    }

    for (var i = inicio; i < fin; i++) {
        var cita = citasFiltradas[i];
        var botonAccion = "<span>Sin acciones</span>";

        if (cita.estado.toLowerCase() === "pendiente") {
            botonAccion = '<button type="button" class="btn-secundario" onclick="eliminarCita(' + cita.id_cita + ')">Cancelar</button>';
        }

        tabla.innerHTML +=
            "<tr>" +
                "<td>#" + cita.id_cita + "</td>" +
                "<td>" + cita.vehiculo + "</td>" +
                "<td>" + cita.fecha_hora + "</td>" +
                "<td>" + cita.estado + "</td>" +
                '<td class="acciones-celda">' + botonAccion + "</td>" +
            "</tr>";
    }

    mostrarPaginacionCitas();
}

function mostrarPaginacionCitas() {
    var contenedor = document.getElementById("paginacion-citas");
    var totalPaginas = Math.ceil(citasFiltradas.length / REGISTROS_POR_PAGINA);

    if (totalPaginas <= 1) {
        contenedor.innerHTML = "";
        return;
    }

    var deshabilitarAnterior = paginaCitas === 1 ? "disabled" : "";
    var deshabilitarSiguiente = paginaCitas === totalPaginas ? "disabled" : "";

    contenedor.innerHTML =
        '<button type="button" class="btn-paginacion" onclick="cambiarPaginaCitas(' + (paginaCitas - 1) + ')" ' + deshabilitarAnterior + '>Anterior</button>' +
        '<span>Página ' + paginaCitas + ' de ' + totalPaginas + '</span>' +
        '<button type="button" class="btn-paginacion" onclick="cambiarPaginaCitas(' + (paginaCitas + 1) + ')" ' + deshabilitarSiguiente + '>Siguiente</button>';
}

function cambiarPaginaCitas(nuevaPagina) {
    paginaCitas = nuevaPagina;
    mostrarTablaCitas();
}

async function solicitarCita() {
    var matricula = document.getElementById("select-matricula").value;
    var fecha = document.getElementById("fecha_cita").value;
    var hora = document.getElementById("hora_cita").value;

    if (matricula === "" || fecha === "" || hora === "") {
        alert("Selecciona vehículo, día y hora.");
        return;
    }

    var datos = {
        matricula: matricula,
        fecha_hora: fecha + " " + hora + ":00"
    };

    try {
        var response = await fetch("../backend/api/api_citas.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(datos)
        });

        var respuesta = await response.json();

        if (respuesta.exito) {
            document.getElementById("form-cita").reset();
            cargarCitas();
        } else {
            alert("Error: " + respuesta.mensaje);
        }
    } catch (error) {
        console.error("Error:", error);
    }
}

async function eliminarCita(idCita) {
    if (!confirm("¿Seguro que quieres cancelar la cita #" + idCita + "?")) {
        return;
    }

    try {
        var response = await fetch("../backend/api/api_citas.php", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id_cita: idCita })
        });

        var respuesta = await response.json();

        if (respuesta.exito) {
            cargarCitas();
        } else {
            alert("Error: " + respuesta.mensaje);
        }
    } catch (error) {
        console.error("Error:", error);
    }
}

// ==========================================
// 3. CONSULTA DE FACTURAS DEL CLIENTE
// ==========================================

async function cargarFacturasCliente() {
    try {
        var response = await fetch("../backend/api/api_facturas.php");
        var respuesta = await response.json();

        var tabla = document.getElementById("tabla-facturas-cliente");
        tabla.innerHTML = "";

        if (!respuesta || !respuesta.exito || respuesta.facturas.length === 0) {
            tabla.innerHTML = '<tr><td colspan="4">No tienes facturas emitidas.</td></tr>';
            return;
        }

        for (var i = 0; i < respuesta.facturas.length; i++) {
            var f = respuesta.facturas[i];
            tabla.innerHTML +=
                "<tr>" +
                    "<td>#" + f.id_factura + "</td>" +
                    "<td>" + f.fecha + "</td>" +
                    "<td>" + Number(f.total).toFixed(2) + " €</td>" +
                    '<td class="acciones-celda">' +
                        '<button type="button" class="btn-secundario" onclick="verDetalleFacturaCliente(' + f.id_factura + ')">Ver Desglose</button>' +
                    "</td>" +
                "</tr>";
        }
    } catch (error) {
        console.error("Error:", error);
    }
}

async function verDetalleFacturaCliente(idFactura) {
    document.getElementById("titulo-factura-cliente").textContent = "Desglose de Factura #" + idFactura;
    document.getElementById("detalle-factura-cliente").classList.remove("oculto");

    try {
        var response = await fetch("../backend/api/api_facturas.php?id_factura=" + idFactura);
        var respuesta = await response.json();

        var tabla = document.getElementById("tabla-detalle-factura-cliente");
        tabla.innerHTML = "";

        if (!respuesta.exito || respuesta.lineas.length === 0) {
            tabla.innerHTML = '<tr><td colspan="4">Esta factura no tiene conceptos detallados.</td></tr>';
            return;
        }

        for (var i = 0; i < respuesta.lineas.length; i++) {
            var l = respuesta.lineas[i];
            var subtotal = Number(l.cantidad) * Number(l.precio_unitario);

            tabla.innerHTML +=
                "<tr>" +
                    "<td>" + l.concepto + "</td>" +
                    "<td>" + l.cantidad + "</td>" +
                    "<td>" + Number(l.precio_unitario).toFixed(2) + " €</td>" +
                    "<td>" + subtotal.toFixed(2) + " €</td>" +
                "</tr>";
        }
    } catch (error) {
        console.error("Error:", error);
    }
}

function cerrarDetalleFacturaCliente() {
    document.getElementById("detalle-factura-cliente").classList.add("oculto");
}

// ==========================================
// 4. CERRAR SESIÓN
// ==========================================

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