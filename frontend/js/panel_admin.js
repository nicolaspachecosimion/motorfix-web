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

// Variables de estado para Facturas
var todasFacturasAdmin = [];
var facturasAdminFiltradas = [];
var paginaAdminFacturas = 1;
var idFacturaEnDetalle = null;

function iniciarPanelAdmin() {
    if (localStorage.getItem("rol") !== "admin") {
        window.location.href = "login.html";
        return;
    }

    var hoy = new Date().toISOString().split("T")[0];
    document.getElementById("factura-fecha").value = hoy;

    cargarVehiculosAdmin();
    cargarCitasAdmin();
    cargarFacturasAdmin();
}

// ==========================================
// 1. GESTIÓN GLOBAL DE VEHÍCULOS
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

    var deshabilitarAnterior = paginaAdminVehiculos === 1 ? "disabled" : "";
    var deshabilitarSiguiente = paginaAdminVehiculos === totalPaginas ? "disabled" : "";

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
    if (!confirm("¿Seguro que quieres eliminar el vehículo " + matricula + "?")) {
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

// ==========================================
// 2. GESTIÓN GLOBAL DE CITAS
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

        var coincideDni = true;
        if (dniFiltro !== "") {
            coincideDni = c.dni_cliente.toLowerCase().indexOf(dniFiltro) !== -1;
        }

        var coincideId = String(c.id_cita).indexOf(texto) !== -1;
        var coincideMatricula = c.matricula.toLowerCase().indexOf(texto) !== -1;
        var coincideFecha = c.fecha_hora.toLowerCase().indexOf(texto) !== -1;
        var coincideEstado = c.estado.toLowerCase().indexOf(texto) !== -1;

        if (coincideDni && (coincideId || coincideMatricula || coincideFecha || coincideEstado)) {
            citasAdminFiltradas.push(c);
        }
    }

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

    var deshabilitarAnterior = paginaAdminCitas === 1 ? "disabled" : "";
    var deshabilitarSiguiente = paginaAdminCitas === totalPaginas ? "disabled" : "";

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
// 3. GESTIÓN DE FACTURAS Y LÍNEAS
// ==========================================

async function cargarFacturasAdmin() {
    try {
        var response = await fetch("../backend/api/api_admin_facturas.php");
        var respuesta = await response.json();

        if (!respuesta || !respuesta.exito) {
            return;
        }

        todasFacturasAdmin = respuesta.facturas;
        rellenarSelectClientesFactura(respuesta.clientes);
        filtrarFacturasAdmin();
    } catch (error) {
        console.error("Error:", error);
    }
}

function rellenarSelectClientesFactura(clientes) {
    var select = document.getElementById("factura-cliente");
    select.innerHTML = '<option value="">Selecciona cliente...</option>';

    for (var i = 0; i < clientes.length; i++) {
        var c = clientes[i];
        var opt = document.createElement("option");
        opt.value = c.dni;
        opt.textContent = c.dni + " - " + c.nombre;
        select.appendChild(opt);
    }
}

function filtrarFacturasAdmin() {
    var texto = document.getElementById("buscador-admin-facturas").value.toLowerCase().trim();
    facturasAdminFiltradas = [];

    for (var i = 0; i < todasFacturasAdmin.length; i++) {
        var f = todasFacturasAdmin[i];
        var nombre = f.nombre_cliente ? f.nombre_cliente.toLowerCase() : "";

        var coincideId = String(f.id_factura).indexOf(texto) !== -1;
        var coincideDni = f.dni_cliente.toLowerCase().indexOf(texto) !== -1;
        var coincideNombre = nombre.indexOf(texto) !== -1;
        var coincideFecha = f.fecha.toLowerCase().indexOf(texto) !== -1;

        if (coincideId || coincideDni || coincideNombre || coincideFecha) {
            facturasAdminFiltradas.push(f);
        }
    }

    paginaAdminFacturas = 1;
    mostrarTablaFacturasAdmin();
}

function mostrarTablaFacturasAdmin() {
    var tabla = document.getElementById("tabla-admin-facturas");
    tabla.innerHTML = "";

    if (facturasAdminFiltradas.length === 0) {
        tabla.innerHTML = '<tr><td colspan="6">No hay facturas registradas.</td></tr>';
        document.getElementById("paginacion-admin-facturas").innerHTML = "";
        return;
    }

    var inicio = (paginaAdminFacturas - 1) * REGISTROS_POR_PAGINA;
    var fin = inicio + REGISTROS_POR_PAGINA;
    if (fin > facturasAdminFiltradas.length) {
        fin = facturasAdminFiltradas.length;
    }

    for (var i = inicio; i < fin; i++) {
        var f = facturasAdminFiltradas[i];
        var cliente = f.nombre_cliente ? f.nombre_cliente : "Sin nombre";

        tabla.innerHTML +=
            "<tr>" +
                "<td>#" + f.id_factura + "</td>" +
                "<td>" + f.dni_cliente + "</td>" +
                "<td>" + cliente + "</td>" +
                "<td>" + f.fecha + "</td>" +
                "<td>" + Number(f.total).toFixed(2) + " €</td>" +
                '<td class="acciones-celda">' +
                    '<button type="button" class="btn-secundario" onclick="abrirDetalleFactura(' + f.id_factura + ')">Líneas / Conceptos</button>' +
                    '<button type="button" class="btn-secundario" onclick="eliminarFacturaAdmin(' + f.id_factura + ')">Eliminar</button>' +
                "</td>" +
            "</tr>";
    }

    mostrarPaginacionFacturasAdmin();
}

function mostrarPaginacionFacturasAdmin() {
    var contenedor = document.getElementById("paginacion-admin-facturas");
    var totalPaginas = Math.ceil(facturasAdminFiltradas.length / REGISTROS_POR_PAGINA);

    if (totalPaginas <= 1) {
        contenedor.innerHTML = "";
        return;
    }

    var deshabilitarAnterior = paginaAdminFacturas === 1 ? "disabled" : "";
    var deshabilitarSiguiente = paginaAdminFacturas === totalPaginas ? "disabled" : "";

    contenedor.innerHTML =
        '<button type="button" class="btn-paginacion" onclick="cambiarPaginaFacturasAdmin(' + (paginaAdminFacturas - 1) + ')" ' + deshabilitarAnterior + '>Anterior</button>' +
        '<span>Página ' + paginaAdminFacturas + ' de ' + totalPaginas + '</span>' +
        '<button type="button" class="btn-paginacion" onclick="cambiarPaginaFacturasAdmin(' + (paginaAdminFacturas + 1) + ')" ' + deshabilitarSiguiente + '>Siguiente</button>';
}

function cambiarPaginaFacturasAdmin(nuevaPagina) {
    paginaAdminFacturas = nuevaPagina;
    mostrarTablaFacturasAdmin();
}

async function crearFacturaAdmin() {
    var dni = document.getElementById("factura-cliente").value;
    var fecha = document.getElementById("factura-fecha").value;

    if (dni === "" || fecha === "") {
        alert("Selecciona cliente y fecha.");
        return;
    }

    try {
        var response = await fetch("../backend/api/api_admin_facturas.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ accion: "crear_factura", dni_cliente: dni, fecha: fecha })
        });

        var respuesta = await response.json();

        if (respuesta.exito) {
            await cargarFacturasAdmin();
            abrirDetalleFactura(respuesta.id_factura);
        } else {
            alert("Error: " + respuesta.mensaje);
        }
    } catch (error) {
        console.error("Error:", error);
    }
}

async function abrirDetalleFactura(idFactura) {
    idFacturaEnDetalle = idFactura;
    document.getElementById("titulo-detalle-factura").textContent = "Conceptos de la Factura #" + idFactura;
    document.getElementById("panel-detalle-factura").classList.remove("oculto");

    try {
        var response = await fetch("../backend/api/api_admin_facturas.php?id_factura=" + idFactura);
        var respuesta = await response.json();

        var tabla = document.getElementById("tabla-lineas-factura");
        tabla.innerHTML = "";

        if (!respuesta.exito || respuesta.lineas.length === 0) {
            tabla.innerHTML = '<tr><td colspan="5">Esta factura aún no tiene conceptos añadidos.</td></tr>';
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
                    '<td class="acciones-celda">' +
                        '<button type="button" class="btn-secundario" onclick="eliminarLineaFactura(' + l.id_linea + ')">Quitar</button>' +
                    "</td>" +
                "</tr>";
        }
    } catch (error) {
        console.error("Error:", error);
    }
}

function cerrarDetalleFactura() {
    idFacturaEnDetalle = null;
    document.getElementById("panel-detalle-factura").classList.add("oculto");
}

async function agregarLineaFactura() {
    if (idFacturaEnDetalle === null) {
        return;
    }

    var concepto = document.getElementById("linea-concepto").value.trim();
    var cantidad = document.getElementById("linea-cantidad").value;
    var precio = document.getElementById("linea-precio").value;

    if (concepto === "" || cantidad <= 0 || precio === "") {
        alert("Rellena concepto, cantidad y precio.");
        return;
    }

    try {
        var response = await fetch("../backend/api/api_admin_facturas.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                accion: "agregar_linea",
                id_factura: idFacturaEnDetalle,
                concepto: concepto,
                cantidad: cantidad,
                precio_unitario: precio
            })
        });

        var respuesta = await response.json();

        if (respuesta.exito) {
            document.getElementById("form-nueva-linea").reset();
            document.getElementById("linea-cantidad").value = 1;
            await abrirDetalleFactura(idFacturaEnDetalle);
            await cargarFacturasAdmin();
        } else {
            alert("Error: " + respuesta.mensaje);
        }
    } catch (error) {
        console.error("Error:", error);
    }
}

async function eliminarLineaFactura(idLinea) {
    try {
        var response = await fetch("../backend/api/api_admin_facturas.php", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id_linea: idLinea, id_factura: idFacturaEnDetalle })
        });

        var respuesta = await response.json();

        if (respuesta.exito) {
            await abrirDetalleFactura(idFacturaEnDetalle);
            await cargarFacturasAdmin();
        }
    } catch (error) {
        console.error("Error:", error);
    }
}

async function eliminarFacturaAdmin(idFactura) {
    if (!confirm("¿Seguro que quieres eliminar la factura #" + idFactura + "?")) {
        return;
    }

    try {
        var response = await fetch("../backend/api/api_admin_facturas.php", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id_factura: idFactura })
        });

        var respuesta = await response.json();

        if (respuesta.exito) {
            if (idFacturaEnDetalle === idFactura) {
                cerrarDetalleFactura();
            }
            cargarFacturasAdmin();
        }
    } catch (error) {
        console.error("Error:", error);
    }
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