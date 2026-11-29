const REGISTROS_POR_PAGINA = 10;

// Estado en memoria para buscador, paginación y edición
let todosVehiculos = [];
let vehiculosFiltrados = [];
let paginaVehiculos = 1;
let matriculaEnEdicion = null;

let todasCitas = [];
let citasFiltradas = [];
let paginaCitas = 1;

function iniciarPanel() {
    const hoy = new Date().toISOString().split("T")[0];
    document.getElementById("fecha_cita").setAttribute("min", hoy);

    cargarVehiculos();
    cargarCitas();
}

// VEHÍCULOS 

function cargarVehiculos() {
    fetch("../backend/api/api_vehiculos.php")
        .then(res => res.json())
        .then(respuesta => {
            if (!respuesta || !respuesta.exito) {
                window.location.href = "login.html";
                return;
            }

            todosVehiculos = respuesta.vehiculos;
            actualizarSelectVehiculos();
            filtrarVehiculos();
        })
        .catch(error => console.error("Error:", error));
}

function actualizarSelectVehiculos() {
    const select = document.getElementById("select-matricula");
    select.innerHTML = '<option value="">Selecciona un vehículo...</option>';

    todosVehiculos.forEach(coche => {
        const opt = document.createElement("option");
        opt.value = coche.matricula;
        opt.textContent = `${coche.matricula} - ${coche.marca} ${coche.modelo}`;
        select.appendChild(opt);
    });
}

function filtrarVehiculos() {
    const texto = document.getElementById("buscador-vehiculos").value.toLowerCase().trim();
    vehiculosFiltrados = todosVehiculos.filter(v =>
        v.matricula.toLowerCase().includes(texto) ||
        v.marca.toLowerCase().includes(texto) ||
        v.modelo.toLowerCase().includes(texto)
    );
    paginaVehiculos = 1;
    renderizarTablaVehiculos();
}

function renderizarTablaVehiculos() {
    const tabla = document.getElementById("tabla-vehiculos");
    tabla.innerHTML = "";

    if (vehiculosFiltrados.length === 0) {
        tabla.innerHTML = '<tr><td colspan="4">No se encontraron vehículos.</td></tr>';
        document.getElementById("paginacion-vehiculos").innerHTML = "";
        return;
    }

    const inicio = (paginaVehiculos - 1) * REGISTROS_POR_PAGINA;
    const fin = inicio + REGISTROS_POR_PAGINA;
    const paginaActual = vehiculosFiltrados.slice(inicio, fin);

    paginaActual.forEach(coche => {
        tabla.innerHTML += `
            <tr>
                <td>${coche.matricula}</td>
                <td>${coche.marca}</td>
                <td>${coche.modelo}</td>
                <td class="acciones-celda">
                    <button type="button" class="btn-secundario" onclick="prepararEdicionVehiculo('${coche.matricula}', '${coche.marca}', '${coche.modelo}')">Modificar</button>
                    <button type="button" class="btn-secundario" onclick="eliminarVehiculo('${coche.matricula}')">Eliminar</button>
                </td>
            </tr>
        `;
    });

    renderizarPaginacion(
        "paginacion-vehiculos",
        vehiculosFiltrados.length,
        paginaVehiculos,
        (nuevaPagina) => {
            paginaVehiculos = nuevaPagina;
            renderizarTablaVehiculos();
        }
    );
}

function prepararEdicionVehiculo(matricula, marca, modelo) {
    matriculaEnEdicion = matricula;
    const inputMatricula = document.getElementById("matricula");
    inputMatricula.value = matricula;
    inputMatricula.disabled = true; // La matrícula es clave primaria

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

function guardarVehiculo() {
    const datos = {
        matricula: document.getElementById("matricula").value,
        marca: document.getElementById("marca").value,
        modelo: document.getElementById("modelo").value
    };

    const metodo = matriculaEnEdicion ? "PUT" : "POST";

    fetch("../backend/api/api_vehiculos.php", {
        method: metodo,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos)
    })
    .then(res => res.json())
    .then(respuesta => {
        if (respuesta.exito) {
            cancelarEdicionVehiculo();
            cargarVehiculos();
            cargarCitas();
        } else {
            alert("Error: " + respuesta.mensaje);
        }
    })
    .catch(error => console.error("Error:", error));
}

function eliminarVehiculo(matricula) {
    if (!confirm(`¿Seguro que quieres eliminar el vehículo ${matricula}?`)) return;

    fetch("../backend/api/api_vehiculos.php", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ matricula })
    })
    .then(res => res.json())
    .then(respuesta => {
        if (respuesta.exito) {
            if (matriculaEnEdicion === matricula) cancelarEdicionVehiculo();
            cargarVehiculos();
        } else {
            alert("Error: " + respuesta.mensaje);
        }
    })
    .catch(error => console.error("Error:", error));
}

// CITAS 

function cargarCitas() {
    fetch("../backend/api/api_citas.php")
        .then(res => res.json())
        .then(respuesta => {
            if (!respuesta || !respuesta.exito) return;
            todasCitas = respuesta.citas;
            filtrarCitas();
        })
        .catch(error => console.error("Error:", error));
}

function filtrarCitas() {
    const texto = document.getElementById("buscador-citas").value.toLowerCase().trim();
    citasFiltradas = todasCitas.filter(c =>
        c.vehiculo.toLowerCase().includes(texto) ||
        c.fecha_hora.toLowerCase().includes(texto) ||
        c.estado.toLowerCase().includes(texto) ||
        String(c.id_cita).includes(texto)
    );
    paginaCitas = 1;
    renderizarTablaCitas();
}

function renderizarTablaCitas() {
    const tabla = document.getElementById("tabla-citas");
    tabla.innerHTML = "";

    if (citasFiltradas.length === 0) {
        tabla.innerHTML = '<tr><td colspan="5">No hay citas registradas.</td></tr>';
        document.getElementById("paginacion-citas").innerHTML = "";
        return;
    }

    const inicio = (paginaCitas - 1) * REGISTROS_POR_PAGINA;
    const fin = inicio + REGISTROS_POR_PAGINA;
    const paginaActual = citasFiltradas.slice(inicio, fin);

    paginaActual.forEach(cita => {
        const esPendiente = cita.estado.toLowerCase() === "pendiente";
        const accion = esPendiente
            ? `<button type="button" class="btn-secundario" onclick="eliminarCita(${cita.id_cita})">Cancelar</button>`
            : `<span>Sin acciones</span>`;

        tabla.innerHTML += `
            <tr>
                <td>#${cita.id_cita}</td>
                <td>${cita.vehiculo}</td>
                <td>${cita.fecha_hora}</td>
                <td>${cita.estado}</td>
                <td class="acciones-celda">${accion}</td>
            </tr>
        `;
    });

    renderizarPaginacion(
        "paginacion-citas",
        citasFiltradas.length,
        paginaCitas,
        (nuevaPagina) => {
            paginaCitas = nuevaPagina;
            renderizarTablaCitas();
        }
    );
}

function solicitarCita() {
    const matricula = document.getElementById("select-matricula").value;
    const fecha = document.getElementById("fecha_cita").value;
    const hora = document.getElementById("hora_cita").value;

    if (!matricula || !fecha || !hora) {
        alert("Selecciona vehículo, día y hora.");
        return;
    }

    const datos = {
        matricula: matricula,
        fecha_hora: `${fecha} ${hora}:00`
    };

    fetch("../backend/api/api_citas.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos)
    })
    .then(res => res.json())
    .then(respuesta => {
        if (respuesta.exito) {
            document.getElementById("form-cita").reset();
            cargarCitas();
        } else {
            alert("Error: " + respuesta.mensaje);
        }
    })
    .catch(error => console.error("Error:", error));
}

function eliminarCita(idCita) {
    if (!confirm(`¿Seguro que quieres cancelar la cita #${idCita}?`)) return;

    fetch("../backend/api/api_citas.php", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_cita: idCita })
    })
    .then(res => res.json())
    .then(respuesta => {
        if (respuesta.exito) {
            cargarCitas();
        } else {
            alert("Error: " + respuesta.mensaje);
        }
    })
    .catch(error => console.error("Error:", error));
}

// PAGINADOR

function renderizarPaginacion(contenedorId, totalRegistros, paginaActual, onCambioPagina) {
    const contenedor = document.getElementById(contenedorId);
    const totalPaginas = Math.ceil(totalRegistros / REGISTROS_POR_PAGINA);

    if (totalPaginas <= 1) {
        contenedor.innerHTML = "";
        return;
    }

    contenedor.innerHTML = "";

    const btnAnterior = document.createElement("button");
    btnAnterior.type = "button";
    btnAnterior.className = "btn-paginacion";
    btnAnterior.textContent = "Anterior";
    btnAnterior.disabled = paginaActual === 1;
    btnAnterior.onclick = () => onCambioPagina(paginaActual - 1);

    const info = document.createElement("span");
    info.textContent = `Página ${paginaActual} de ${totalPaginas}`;

    const btnSiguiente = document.createElement("button");
    btnSiguiente.type = "button";
    btnSiguiente.className = "btn-paginacion";
    btnSiguiente.textContent = "Siguiente";
    btnSiguiente.disabled = paginaActual === totalPaginas;
    btnSiguiente.onclick = () => onCambioPagina(paginaActual + 1);

    contenedor.appendChild(btnAnterior);
    contenedor.appendChild(info);
    contenedor.appendChild(btnSiguiente);
}

// SESIÓN 

function cerrarSesion() {
    fetch("../backend/api/logout.php")
        .then(res => res.json())
        .then(() => {
            localStorage.removeItem("rol");
            window.location.href = "login.html";
        })
        .catch(error => console.error("Error:", error));
}