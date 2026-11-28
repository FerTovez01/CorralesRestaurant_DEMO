
// =====================================
// GESTIÓN DE EMPLEADOS Y TURNOS
// =====================================

const CLAVES_PERSONAL = {
    empleados: "corrales_empleados",
    turnos: "corrales_turnos",
    asistencia: "corrales_asistencia",
    justificaciones: "corrales_justificaciones"
};

const CARGOS_PERSONAL = [
    "Administrador",
    "Caja",
    "Cocina",
    "Mesero",
    "Repartidor",
    "Personal de limpieza"
];

const DIAS_PERSONAL = [
    "Lun", "Mar", "Mié", "Jue",
    "Vie", "Sáb", "Dom"
];

const turnosInicialesPersonal = [
    {
        id: 1,
        nombre: "Matutino",
        entrada: "06:00",
        salida: "14:00",
        tolerancia: 10,
        dias: [0, 1, 2, 3, 4, 5],
        activo: true,
        observaciones: ""
    },
    {
        id: 2,
        nombre: "Vespertino",
        entrada: "14:00",
        salida: "22:00",
        tolerancia: 10,
        dias: [0, 1, 2, 3, 4, 5],
        activo: true,
        observaciones: ""
    },
    {
        id: 3,
        nombre: "Nocturno",
        entrada: "22:00",
        salida: "06:00",
        tolerancia: 10,
        dias: [0, 1, 2, 3, 4, 5],
        activo: true,
        observaciones: ""
    }
];

const empleadosInicialesPersonal = [
    {
        id: 1,
        nombre: "Empleado 01",
        cargo: "Cocina",
        turnoId: 1,
        pin: "1111",
        telefono: "",
        correo: "",
        activo: true
    },
    {
        id: 2,
        nombre: "Empleado 02",
        cargo: "Cocina",
        turnoId: 2,
        pin: "2222",
        telefono: "",
        correo: "",
        activo: true
    },
    {
        id: 3,
        nombre: "Empleado 03",
        cargo: "Caja",
        turnoId: 1,
        pin: "3333",
        telefono: "",
        correo: "",
        activo: true
    },
    {
        id: 4,
        nombre: "Empleado 04",
        cargo: "Caja",
        turnoId: 3,
        pin: "4444",
        telefono: "",
        correo: "",
        activo: true
    }
];

function leerDatosPersonal(clave, inicial = []) {

    const datos = localStorage.getItem(clave);

    return datos === null
        ? JSON.parse(JSON.stringify(inicial))
        : JSON.parse(datos);

}

let empleados = leerDatosPersonal(
    CLAVES_PERSONAL.empleados,
    empleadosInicialesPersonal
);

let turnosPersonal = leerDatosPersonal(
    CLAVES_PERSONAL.turnos,
    turnosInicialesPersonal
);

let asistenciaPersonal = leerDatosPersonal(
    CLAVES_PERSONAL.asistencia
);

let justificacionesPersonal = leerDatosPersonal(
    CLAVES_PERSONAL.justificaciones
);

let pestanaPersonalActual = "empleados";

function guardarDatosPersonal() {

    localStorage.setItem(
        CLAVES_PERSONAL.empleados,
        JSON.stringify(empleados)
    );

    localStorage.setItem(
        CLAVES_PERSONAL.turnos,
        JSON.stringify(turnosPersonal)
    );

    localStorage.setItem(
        CLAVES_PERSONAL.asistencia,
        JSON.stringify(asistenciaPersonal)
    );

    localStorage.setItem(
        CLAVES_PERSONAL.justificaciones,
        JSON.stringify(justificacionesPersonal)
    );

}

guardarDatosPersonal();

function fechaPersonalActual() {

    const f = new Date();

    return f.getFullYear() + "-" +
        String(f.getMonth() + 1).padStart(2, "0") + "-" +
        String(f.getDate()).padStart(2, "0");

}

function codigoEmpleado(id) {

    return "EMP-" + String(id).padStart(3, "0");

}

function codigoTurno(id) {

    return "TUR-" + String(id).padStart(3, "0");

}

function nuevoIdPersonal(lista) {

    return Math.max(0, ...lista.map(x => x.id)) + 1;

}

function obtenerTurnoPersonal(id) {

    return turnosPersonal.find(
        t => t.id === Number(id)
    );

}

function nombreTurnoPersonal(id) {

    return obtenerTurnoPersonal(id)?.nombre ||
        "Sin asignar";

}

function inicialesEmpleado(nombre) {

    return nombre.trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(x => x.charAt(0).toUpperCase())
        .join("");

}

function minutosHorarioPersonal(hora) {

    const [h, m] = hora.split(":").map(Number);

    return h * 60 + m;

}

function duracionTurnoPersonal(entrada, salida) {

    return (
        minutosHorarioPersonal(salida) -
        minutosHorarioPersonal(entrada) +
        1440
    ) % 1440;

}

function formatoHoraPersonal(hora) {

    if (!hora) return "—";

    const [h, m] = hora.split(":").map(Number);

    return String(h % 12 || 12).padStart(2, "0") +
        ":" + String(m).padStart(2, "0") +
        (h >= 12 ? " PM" : " AM");

}

function estadoPersonalHTML(estado) {

    let clase = "emp-inactivo";

    if (["Activo", "Puntual", "Aprobada",
         "Justificado"].includes(estado)) {
        clase = "emp-activo";
    }

    if (["Atraso", "Pendiente"].includes(estado)) {
        clase = "emp-atraso";
    }

    if (["Ausente", "Rechazada"].includes(estado)) {
        clase = "emp-ausente";
    }

    return `<span class="emp-estado ${clase}">
        ${textoSeguro(estado)}
    </span>`;

}

function vacioPersonal(columnas, mensaje) {

    return `
        <tr>
            <td colspan="${columnas}" class="emp-vacio">
                <i class="fa-solid fa-folder-open"></i>
                ${textoSeguro(mensaje)}
            </td>
        </tr>
    `;

}

function campoDetallePersonal(titulo, valor) {

    return `
        <div class="emp-detalle-campo">
            <small>${textoSeguro(titulo)}</small>
            <strong>${textoSeguro(String(valor ?? "—"))}</strong>
        </div>
    `;

}

function abrirModalPersonal(titulo, contenido) {

    const modal = document.getElementById("modalPersonal");

    modal.innerHTML = `
        <div class="emp-modal-header">
            <h2>${textoSeguro(titulo)}</h2>

            <button type="button"
                class="emp-cerrar"
                onclick="cerrarModalPersonal()">

                <i class="fa-solid fa-xmark"></i>

            </button>
        </div>

        ${contenido}
    `;

    if (!modal.open) modal.showModal();

}

function cerrarModalPersonal() {

    document.getElementById("modalPersonal").close();

}

function errorPersonal(mensaje) {

    const error = document.getElementById("errorPersonal");

    error.textContent = mensaje;
    error.classList.add("visible");

}

function confirmarAccionPersonal(titulo, mensaje, accion) {

    abrirModalPersonal(titulo, `
        <div class="emp-modal-body">
            <div class="emp-aviso">
                ${textoSeguro(mensaje)}
            </div>
        </div>

        <div class="emp-modal-footer">

            <button class="emp-boton-secundario"
                onclick="cerrarModalPersonal()">
                Cancelar
            </button>

            <button class="emp-boton"
                id="confirmarAccionPersonal">
                Confirmar
            </button>

        </div>
    `);

    document.getElementById(
        "confirmarAccionPersonal"
    ).onclick = accion;

}


// =====================================
// PANTALLA PRINCIPAL
// =====================================

function renderizarEmpleados() {

    const contenedor =
        document.getElementById("moduloDinamico");

    contenedor.innerHTML = `

        <div class="emp-encabezado">

            <div>
                <h1>Gestión de empleados</h1>

                <p>
                    Administración de personal,
                    turnos y asistencia.
                </p>
            </div>

            <button class="emp-boton"
                id="btnNuevoPersonal"
                onclick="abrirFormularioEmpleado()">

                <i class="fa-solid fa-plus"></i>
                Nuevo empleado

            </button>

        </div>

        <div class="emp-indicadores"
            id="indicadoresPersonal">
        </div>

        <div class="emp-pestanas">

            <button class="emp-pestana"
                data-personal="empleados"
                onclick="cambiarPestanaPersonal('empleados')">

                <i class="fa-solid fa-users"></i>
                Empleados

            </button>

            <button class="emp-pestana"
                data-personal="turnos"
                onclick="cambiarPestanaPersonal('turnos')">

                <i class="fa-solid fa-clock"></i>
                Turnos

            </button>

            <button class="emp-pestana"
                data-personal="asistencia"
                onclick="cambiarPestanaPersonal('asistencia')">

                <i class="fa-solid fa-user-check"></i>
                Asistencia

            </button>

            <button class="emp-pestana"
                data-personal="justificaciones"
                onclick="cambiarPestanaPersonal('justificaciones')">

                <i class="fa-solid fa-file-lines"></i>
                Justificaciones

            </button>

        </div>

        <div id="contenidoPersonal"></div>

        <dialog class="emp-modal"
            id="modalPersonal">
        </dialog>

    `;

    actualizarIndicadoresPersonal();

    cambiarPestanaPersonal(pestanaPersonalActual);

}

function actualizarIndicadoresPersonal() {

    const contenedor =
        document.getElementById("indicadoresPersonal");

    if (!contenedor) return;

    const hoy = fechaPersonalActual();

    const presentes = new Set(
        asistenciaPersonal
            .filter(a => a.entrada && !a.salida)
            .map(a => a.empleadoId)
    ).size;

    const atrasos = asistenciaPersonal.filter(
        a => a.fecha === hoy && a.estado === "Atraso"
    ).length;

    const tarjetas = [
        {
            icono: "fa-users",
            titulo: "Empleados activos",
            valor: empleados.filter(e => e.activo).length
        },
        {
            icono: "fa-clock",
            titulo: "Turnos activos",
            valor: turnosPersonal.filter(t => t.activo).length
        },
        {
            icono: "fa-user-check",
            titulo: "Personal presente",
            valor: presentes
        },
        {
            icono: "fa-user-clock",
            titulo: "Atrasos del día",
            valor: atrasos
        }
    ];

    contenedor.innerHTML = tarjetas.map(t => `
        <div class="emp-tarjeta">

            <div class="emp-icono">
                <i class="fa-solid ${t.icono}"></i>
            </div>

            <p>${t.titulo}</p>

            <h2>${t.valor}</h2>

        </div>
    `).join("");

}

function cambiarPestanaPersonal(pestana) {

    pestanaPersonalActual = pestana;

    document.querySelectorAll(".emp-pestana")
        .forEach(b => {

            b.classList.toggle(
                "activa",
                b.dataset.personal === pestana
            );

        });

    const boton =
        document.getElementById("btnNuevoPersonal");

    boton.style.display = "inline-flex";

    if (pestana === "empleados") {

        boton.innerHTML = `
            <i class="fa-solid fa-plus"></i>
            Nuevo empleado
        `;

        boton.onclick = () => abrirFormularioEmpleado();

        renderizarListaEmpleados();

    } else if (pestana === "turnos") {

        boton.innerHTML = `
            <i class="fa-solid fa-plus"></i>
            Nuevo turno
        `;

        boton.onclick = () => abrirFormularioTurno();

        renderizarTurnosPersonal();

    } else if (pestana === "asistencia") {

        boton.style.display = "none";

        renderizarAsistenciaPersonal();

    } else if (pestana === "justificaciones") {

        boton.innerHTML = `
            <i class="fa-solid fa-plus"></i>
            Nueva justificación
        `;

        boton.onclick = () => abrirFormularioJustificacion();

        renderizarJustificacionesPersonal();

    }

}

// =====================================
// LISTADO DE EMPLEADOS
// =====================================

function renderizarListaEmpleados() {

    document.getElementById("contenidoPersonal")
        .innerHTML = `

        <article class="emp-panel">

            <h3>Personal registrado</h3>

            <p class="emp-descripcion">
                Administra los empleados, cargos
                y horarios asignados.
            </p>

            <div class="emp-filtros">

                <div class="emp-buscador">

                    <i class="fa-solid fa-magnifying-glass"></i>

                    <input id="buscarEmpleado"
                        placeholder="Buscar empleado..."
                        oninput="renderizarTablaEmpleados()">

                </div>

                <select id="filtroCargoEmpleado"
                    onchange="renderizarTablaEmpleados()">

                    <option value="">Todos los cargos</option>

                    ${CARGOS_PERSONAL.map(c => `
                        <option>${textoSeguro(c)}</option>
                    `).join("")}

                </select>

                <select id="filtroEstadoEmpleado"
                    onchange="renderizarTablaEmpleados()">

                    <option value="">Todos los estados</option>
                    <option value="activo">Activo</option>
                    <option value="inactivo">Inactivo</option>

                </select>

            </div>

            <div class="tabla-contenedor">

                <table>

                    <thead>
                        <tr>
                            <th>Código</th>
                            <th>Empleado</th>
                            <th>Cargo</th>
                            <th>Turno</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>

                    <tbody id="tablaEmpleados"></tbody>

                </table>

            </div>

        </article>

    `;

    renderizarTablaEmpleados();

}

function renderizarTablaEmpleados() {

    const buscar = document.getElementById(
        "buscarEmpleado"
    ).value.toLowerCase();

    const cargo = document.getElementById(
        "filtroCargoEmpleado"
    ).value;

    const estado = document.getElementById(
        "filtroEstadoEmpleado"
    ).value;

    const lista = empleados.filter(e => {

        const texto = (
            e.nombre + " " + codigoEmpleado(e.id)
        ).toLowerCase();

        return texto.includes(buscar) &&
            (!cargo || e.cargo === cargo) &&
            (!estado ||
                (estado === "activo") === e.activo);

    });

    document.getElementById("tablaEmpleados")
        .innerHTML = lista.length
        ? lista.map(e => `

            <tr>

                <td class="emp-codigo">
                    ${codigoEmpleado(e.id)}
                </td>

                <td>

                    <div class="emp-identidad">

                        <div class="emp-avatar">
                            ${textoSeguro(inicialesEmpleado(e.nombre))}
                        </div>

                        <div>
                            <strong>${textoSeguro(e.nombre)}</strong>
                            <small>${textoSeguro(e.correo || "Sin correo")}</small>
                        </div>

                    </div>

                </td>

                <td>${textoSeguro(e.cargo)}</td>

                <td>${textoSeguro(nombreTurnoPersonal(e.turnoId))}</td>

                <td>
                    ${estadoPersonalHTML(
                        e.activo ? "Activo" : "Inactivo"
                    )}
                </td>

                <td>

                    <button class="emp-accion"
                        title="Ver empleado"
                        onclick="verDetalleEmpleado(${e.id})">

                        <i class="fa-solid fa-eye"></i>

                    </button>

                    <button class="emp-accion"
                        title="Editar empleado"
                        onclick="abrirFormularioEmpleado(${e.id})">

                        <i class="fa-solid fa-pen"></i>

                    </button>

                    <button class="emp-accion"
                        title="Cambiar estado"
                        onclick="confirmarEstadoEmpleado(${e.id})">

                        <i class="fa-solid fa-power-off"></i>

                    </button>

                </td>

            </tr>

        `).join("")
        : vacioPersonal(6, "No se encontraron empleados.");

}


// =====================================
// FORMULARIO DE EMPLEADOS
// =====================================

function abrirFormularioEmpleado(id = null) {

    const e = empleados.find(x => x.id === id);

    abrirModalPersonal(
        e ? "Editar empleado" : "Registrar empleado",
        `

        <form onsubmit="guardarFormularioEmpleado(event, ${id})">

            <div class="emp-modal-body">

                <div class="emp-campo">

                    <label>Nombre completo</label>

                    <input id="empNombre"
                        value="${textoSeguro(e?.nombre || "")}"
                        required>

                </div>

                <div class="emp-dos-columnas">

                    <div class="emp-campo">

                        <label>Cargo</label>

                        <select id="empCargo" required>

                            <option value="">Seleccionar cargo</option>

                            ${CARGOS_PERSONAL.map(c => `
                                <option value="${textoSeguro(c)}"
                                    ${e?.cargo === c ? "selected" : ""}>
                                    ${textoSeguro(c)}
                                </option>
                            `).join("")}

                        </select>

                    </div>

                    <div class="emp-campo">

                        <label>Turno asignado</label>

                        <select id="empTurno" required>

                            <option value="">Seleccionar turno</option>

                            ${turnosPersonal
                                .filter(t => t.activo || t.id === e?.turnoId)
                                .map(t => `
                                    <option value="${t.id}"
                                        ${e?.turnoId === t.id ? "selected" : ""}>
                                        ${textoSeguro(t.nombre)}
                                    </option>
                                `).join("")}

                        </select>

                    </div>

                    <div class="emp-campo">

                        <label>Teléfono de prueba</label>

                        <input id="empTelefono"
                            value="${textoSeguro(e?.telefono || "")}">

                    </div>

                    <div class="emp-campo">

                        <label>Correo de prueba</label>

                        <input type="email"
                            id="empCorreo"
                            value="${textoSeguro(e?.correo || "")}">

                    </div>

                    <div class="emp-campo">

                        <label>PIN de demostración</label>

                        <input id="empPin"
                            inputmode="numeric"
                            maxlength="4"
                            pattern="[0-9]{4}"
                            value="${textoSeguro(e?.pin || "")}"
                            required>

                    </div>

                    <div class="emp-campo">

                        <label>Estado</label>

                        <select id="empEstado">

                            <option value="activo"
                                ${e?.activo !== false ? "selected" : ""}>
                                Activo
                            </option>

                            <option value="inactivo"
                                ${e?.activo === false ? "selected" : ""}>
                                Inactivo
                            </option>

                        </select>

                    </div>

                </div>

                <div class="emp-aviso">
                    Utiliza únicamente datos ficticios.
                    El PIN es una credencial simulada
                    para la demostración académica.
                </div>

                <div class="emp-error"
                    id="errorPersonal">
                </div>

            </div>

            <div class="emp-modal-footer">

                <button type="button"
                    class="emp-boton-secundario"
                    onclick="cerrarModalPersonal()">

                    Cancelar

                </button>

                <button type="submit"
                    class="emp-boton">

                    <i class="fa-solid fa-floppy-disk"></i>
                    Guardar empleado

                </button>

            </div>

        </form>

    `);

}

function guardarFormularioEmpleado(event, id) {

    event.preventDefault();

    const nombre = document.getElementById(
        "empNombre"
    ).value.trim();

    const cargo = document.getElementById(
        "empCargo"
    ).value;

    const turnoId = Number(
        document.getElementById("empTurno").value
    );

    const pin = document.getElementById(
        "empPin"
    ).value.trim();

    const activo = document.getElementById(
        "empEstado"
    ).value === "activo";

    const turno = obtenerTurnoPersonal(turnoId);

    if (!nombre || !CARGOS_PERSONAL.includes(cargo) ||
        !turno || (activo && !turno.activo)) {

        errorPersonal(
            "Completa los datos y selecciona un turno válido."
        );

        return;

    }

    if (!/^\d{4}$/.test(pin)) {

        errorPersonal("El PIN debe contener cuatro números.");

        return;

    }

    if (empleados.some(e => e.pin === pin && e.id !== id)) {

        errorPersonal("Este PIN ya está asignado.");

        return;

    }

    const datos = {
        nombre,
        cargo,
        turnoId,
        pin,
        activo,
        telefono: document.getElementById("empTelefono").value.trim(),
        correo: document.getElementById("empCorreo").value.trim()
    };

    if (id === null) {

        empleados.push({
            id: nuevoIdPersonal(empleados),
            ...datos
        });

    } else {

        const indice = empleados.findIndex(e => e.id === id);

        if (indice === -1) return;

        empleados[indice] = {
            ...empleados[indice],
            ...datos
        };

    }

    guardarDatosPersonal();

    cerrarModalPersonal();

    actualizarIndicadoresPersonal();

    renderizarListaEmpleados();

    mensajeInventario("Empleado guardado correctamente.");

}


// =====================================
// DETALLE Y ESTADO
// =====================================

function verDetalleEmpleado(id) {

    const e = empleados.find(x => x.id === id);

    if (!e) return;

    abrirModalPersonal("Detalle del empleado", `

        <div class="emp-modal-body">

            <div class="emp-detalle">

                ${campoDetallePersonal("Código", codigoEmpleado(e.id))}
                ${campoDetallePersonal("Nombre", e.nombre)}
                ${campoDetallePersonal("Cargo", e.cargo)}
                ${campoDetallePersonal("Turno", nombreTurnoPersonal(e.turnoId))}
                ${campoDetallePersonal("Teléfono", e.telefono || "—")}
                ${campoDetallePersonal("Correo", e.correo || "—")}
                ${campoDetallePersonal("PIN demo", e.pin)}
                ${campoDetallePersonal("Estado", e.activo ? "Activo" : "Inactivo")}

            </div>

        </div>

        <div class="emp-modal-footer">

            <button class="emp-boton"
                onclick="cerrarModalPersonal()">
                Cerrar
            </button>

        </div>

    `);

}

function confirmarEstadoEmpleado(id) {

    const e = empleados.find(x => x.id === id);

    if (!e) return;

    if (!e.activo && !obtenerTurnoPersonal(e.turnoId)?.activo) {

        mensajeInventario(
            "Asigna primero un turno activo al empleado."
        );

        return;

    }

    confirmarAccionPersonal(
        e.activo ? "Inactivar empleado" : "Activar empleado",
        "¿Deseas cambiar el estado de " + e.nombre + "?",
        () => {

            e.activo = !e.activo;

            guardarDatosPersonal();

            cerrarModalPersonal();

            actualizarIndicadoresPersonal();

            renderizarListaEmpleados();

        }
    );

}

// =====================================
// GESTIÓN DE TURNOS
// =====================================

function renderizarTurnosPersonal() {

    document.getElementById("contenidoPersonal")
        .innerHTML = `

        <div class="emp-panel">

            <h3>Horarios laborales</h3>

            <p class="emp-descripcion">
                Configura los horarios, días laborales
                y tolerancia de atraso.
            </p>

            <div class="emp-turnos-grid">

                ${turnosPersonal.map(t => {

                    const cantidad = empleados.filter(
                        e => e.activo && e.turnoId === t.id
                    ).length;

                    const duracion = duracionTurnoPersonal(
                        t.entrada, t.salida
                    );

                    return `

                        <article class="emp-turno">

                            <div class="emp-turno-header">

                                <div class="emp-icono">
                                    <i class="fa-solid fa-clock"></i>
                                </div>

                                <div>
                                    <h3>${textoSeguro(t.nombre)}</h3>
                                    <small>${codigoTurno(t.id)}</small>
                                </div>

                            </div>

                            <div class="emp-turno-horario">

                                <div>
                                    <small>Entrada</small>
                                    <strong>${formatoHoraPersonal(t.entrada)}</strong>
                                </div>

                                <div>
                                    <small>Salida</small>
                                    <strong>${formatoHoraPersonal(t.salida)}</strong>
                                </div>

                            </div>

                            <div class="emp-turno-info">

                                <p>
                                    <i class="fa-solid fa-users"></i>
                                    ${cantidad} empleados asignados
                                </p>

                                <p>
                                    <i class="fa-solid fa-hourglass-half"></i>
                                    ${Math.floor(duracion / 60)} h
                                    ${duracion % 60} min
                                </p>

                                <p>
                                    Tolerancia: ${t.tolerancia} minutos
                                </p>

                                <p>
                                    ${t.dias.map(d => DIAS_PERSONAL[d]).join(", ")}
                                </p>

                                ${estadoPersonalHTML(
                                    t.activo ? "Activo" : "Inactivo"
                                )}

                            </div>

                            <div class="emp-turno-acciones">

                                <button class="emp-accion"
                                    title="Ver personal asignado"
                                    onclick="verPersonalTurno(${t.id})">

                                    <i class="fa-solid fa-users"></i>

                                </button>

                                <button class="emp-accion"
                                    title="Editar turno"
                                    onclick="abrirFormularioTurno(${t.id})">

                                    <i class="fa-solid fa-pen"></i>

                                </button>

                                <button class="emp-accion"
                                    title="Cambiar estado"
                                    onclick="confirmarEstadoTurno(${t.id})">

                                    <i class="fa-solid fa-power-off"></i>

                                </button>

                            </div>

                        </article>

                    `;

                }).join("")}

            </div>

        </div>

    `;

}


// =====================================
// FORMULARIO DE TURNOS
// =====================================

function abrirFormularioTurno(id = null) {

    const t = turnosPersonal.find(x => x.id === id);

    abrirModalPersonal(
        t ? "Editar turno" : "Registrar nuevo turno",
        `

        <form onsubmit="guardarFormularioTurno(event, ${id})">

            <div class="emp-modal-body">

                <div class="emp-campo">

                    <label>Nombre del turno</label>

                    <input id="turnoNombre"
                        value="${textoSeguro(t?.nombre || "")}"
                        required>

                </div>

                <div class="emp-dos-columnas">

                    <div class="emp-campo">

                        <label>Hora de entrada</label>

                        <input type="time"
                            id="turnoEntrada"
                            value="${t?.entrada || "06:00"}"
                            onchange="actualizarDuracionTurno()"
                            required>

                    </div>

                    <div class="emp-campo">

                        <label>Hora de salida</label>

                        <input type="time"
                            id="turnoSalida"
                            value="${t?.salida || "14:00"}"
                            onchange="actualizarDuracionTurno()"
                            required>

                    </div>

                    <div class="emp-campo">

                        <label>Tolerancia de atraso (minutos)</label>

                        <input type="number"
                            id="turnoTolerancia"
                            min="0"
                            max="120"
                            value="${t?.tolerancia ?? 10}"
                            required>

                    </div>

                    <div class="emp-campo">

                        <label>Estado</label>

                        <select id="turnoEstado">

                            <option value="activo"
                                ${t?.activo !== false ? "selected" : ""}>
                                Activo
                            </option>

                            <option value="inactivo"
                                ${t?.activo === false ? "selected" : ""}>
                                Inactivo
                            </option>

                        </select>

                    </div>

                </div>

                <div class="emp-campo">

                    <label>Días laborales</label>

                    <div class="emp-dias">

                        ${DIAS_PERSONAL.map((d, i) => `

                            <label class="emp-dia">

                                <input type="checkbox"
                                    name="diasTurno"
                                    value="${i}"
                                    ${(t?.dias || [0,1,2,3,4,5])
                                        .includes(i) ? "checked" : ""}>

                                <span>${d}</span>

                            </label>

                        `).join("")}

                    </div>

                </div>

                <div class="emp-campo">

                    <label>Observaciones</label>

                    <textarea id="turnoObservaciones">${textoSeguro(
                        t?.observaciones || ""
                    )}</textarea>

                </div>

                <div class="emp-aviso"
                    id="resumenDuracionTurno">
                </div>

                <div class="emp-error"
                    id="errorPersonal">
                </div>

            </div>

            <div class="emp-modal-footer">

                <button type="button"
                    class="emp-boton-secundario"
                    onclick="cerrarModalPersonal()">
                    Cancelar
                </button>

                <button type="submit"
                    class="emp-boton">

                    <i class="fa-solid fa-floppy-disk"></i>
                    Guardar turno

                </button>

            </div>

        </form>

    `);

    actualizarDuracionTurno();

}

function actualizarDuracionTurno() {

    const entrada = document.getElementById("turnoEntrada").value;

    const salida = document.getElementById("turnoSalida").value;

    const resumen = document.getElementById("resumenDuracionTurno");

    if (!entrada || !salida) {

        resumen.textContent = "Completa el horario.";

        return;

    }

    const minutos = duracionTurnoPersonal(entrada, salida);

    resumen.textContent =
        "Duración del turno: " +
        Math.floor(minutos / 60) + " horas y " +
        minutos % 60 + " minutos." +
        (salida < entrada
            ? " Finaliza al día siguiente."
            : "");

}

function guardarFormularioTurno(event, id) {

    event.preventDefault();

    const nombre = document.getElementById(
        "turnoNombre"
    ).value.trim();

    const entrada = document.getElementById("turnoEntrada").value;

    const salida = document.getElementById("turnoSalida").value;

    const tolerancia = Number(
        document.getElementById("turnoTolerancia").value
    );

    const dias = Array.from(
        document.querySelectorAll(
            'input[name="diasTurno"]:checked'
        )
    ).map(x => Number(x.value));

    const activo = document.getElementById(
        "turnoEstado"
    ).value === "activo";

    if (!nombre || !entrada || !salida ||
        entrada === salida || !dias.length ||
        !Number.isInteger(tolerancia) ||
        tolerancia < 0 || tolerancia > 120) {

        errorPersonal(
            "Verifica el horario, tolerancia y días laborales."
        );

        return;

    }

    if (turnosPersonal.some(t =>
        t.id !== id &&
        t.nombre.toLowerCase() === nombre.toLowerCase()
    )) {

        errorPersonal("Ya existe un turno con ese nombre.");

        return;

    }

    if (!activo && empleados.some(e =>
        e.activo && e.turnoId === id
    )) {

        errorPersonal(
            "Reasigna los empleados antes de inactivar el turno."
        );

        return;

    }

    const datos = {
        nombre,
        entrada,
        salida,
        tolerancia,
        dias,
        activo,
        observaciones: document.getElementById(
            "turnoObservaciones"
        ).value.trim()
    };

    if (id === null) {

        turnosPersonal.push({
            id: nuevoIdPersonal(turnosPersonal),
            ...datos
        });

    } else {

        const indice = turnosPersonal.findIndex(t => t.id === id);

        if (indice === -1) return;

        turnosPersonal[indice] = {
            ...turnosPersonal[indice],
            ...datos
        };

    }

    guardarDatosPersonal();

    cerrarModalPersonal();

    actualizarIndicadoresPersonal();

    renderizarTurnosPersonal();

    mensajeInventario("Turno guardado correctamente.");

}


// =====================================
// PERSONAL ASIGNADO
// =====================================

function verPersonalTurno(id) {

    const turno = obtenerTurnoPersonal(id);

    if (!turno) return;

    const lista = empleados.filter(
        e => e.turnoId === id
    );

    abrirModalPersonal("Personal del turno " + turno.nombre, `

        <div class="emp-modal-body">

            <div class="tabla-contenedor">

                <table>

                    <thead>
                        <tr>
                            <th>Empleado</th>
                            <th>Cargo</th>
                            <th>Estado</th>
                        </tr>
                    </thead>

                    <tbody>

                        ${lista.length
                            ? lista.map(e => `
                                <tr>
                                    <td>${textoSeguro(e.nombre)}</td>
                                    <td>${textoSeguro(e.cargo)}</td>
                                    <td>${estadoPersonalHTML(
                                        e.activo ? "Activo" : "Inactivo"
                                    )}</td>
                                </tr>
                            `).join("")
                            : vacioPersonal(3, "Sin empleados asignados.")}

                    </tbody>

                </table>

            </div>

        </div>

        <div class="emp-modal-footer">

            <button class="emp-boton"
                onclick="cerrarModalPersonal()">
                Cerrar
            </button>

        </div>

    `);

}

function confirmarEstadoTurno(id) {

    const turno = obtenerTurnoPersonal(id);

    if (!turno) return;

    if (turno.activo && empleados.some(e =>
        e.activo && e.turnoId === id
    )) {

        mensajeInventario(
            "Reasigna los empleados antes de inactivar este turno."
        );

        return;

    }

    confirmarAccionPersonal(
        "Cambiar estado del turno",
        "¿Deseas cambiar el estado del turno " + turno.nombre + "?",
        () => {

            turno.activo = !turno.activo;

            guardarDatosPersonal();

            cerrarModalPersonal();

            actualizarIndicadoresPersonal();

            renderizarTurnosPersonal();

        }
    );

}

// =====================================
// CONTROL DE ASISTENCIA
// =====================================

function renderizarAsistenciaPersonal() {

    document.getElementById("contenidoPersonal")
        .innerHTML = `

        <article class="emp-panel">

            <h3>Registro de asistencia</h3>

            <p class="emp-descripcion">
                Consulta las entradas, salidas,
                atrasos y ausencias del personal.
            </p>

            <div class="emp-filtros">

                <div class="emp-buscador">

                    <i class="fa-solid fa-magnifying-glass"></i>

                    <input id="buscarAsistencia"
                        placeholder="Buscar empleado..."
                        oninput="renderizarTablaAsistencia()">

                </div>

                <input type="date"
                    id="fechaAsistencia"
                    value="${fechaPersonalActual()}"
                    max="${fechaPersonalActual()}"
                    onchange="renderizarTablaAsistencia()">

                <select id="estadoAsistencia"
                    onchange="renderizarTablaAsistencia()">

                    <option value="">Todos los estados</option>
                    <option>Puntual</option>
                    <option>Atraso</option>
                    <option>Ausente</option>
                    <option>Justificado</option>
                    <option>Pendiente</option>
                    <option>Descanso</option>

                </select>

            </div>

            <div class="tabla-contenedor">

                <table>

                    <thead>
                        <tr>
                            <th>Empleado</th>
                            <th>Turno</th>
                            <th>Entrada</th>
                            <th>Salida</th>
                            <th>Atraso</th>
                            <th>Estado</th>
                        </tr>
                    </thead>

                    <tbody id="tablaAsistencia"></tbody>

                </table>

            </div>

        </article>

        <div class="emp-aviso">

            <i class="fa-solid fa-circle-info"></i>

            Las marcaciones se recibirán desde
            el portal independiente del empleado.
            Los horarios y registros corresponden
            a una demostración académica.

        </div>

    `;

    renderizarTablaAsistencia();

}

function obtenerFilasAsistencia(fecha) {

    const ahora = new Date();

    const dia = (
        new Date(fecha + "T12:00:00").getDay() + 6
    ) % 7;

    return empleados
        .filter(e => e.activo ||
            asistenciaPersonal.some(a =>
                a.empleadoId === e.id && a.fecha === fecha
            )
        )
        .map(e => {

            const turno = obtenerTurnoPersonal(e.turnoId);

            const marca = asistenciaPersonal.find(a =>
                a.empleadoId === e.id && a.fecha === fecha
            );

            const justificado = justificacionesPersonal.some(j =>
                j.empleadoId === e.id &&
                j.fecha === fecha &&
                j.estado === "Aprobada"
            );

            let estado = "Pendiente";

            if (marca) {

                estado = marca.estado;

            } else if (!turno || !turno.dias.includes(dia)) {

                estado = "Descanso";

            } else {

                const fin = new Date(
                    fecha + "T" + turno.salida + ":00"
                );

                if (turno.salida < turno.entrada) {

                    fin.setDate(fin.getDate() + 1);

                }

                if (ahora >= fin) {

                    estado = "Ausente";

                }

            }

            if (justificado &&
                ["Ausente", "Atraso"].includes(estado)) {

                estado = "Justificado";

            }

            return {
                empleadoId: e.id,
                nombre: e.nombre,
                turno: marca?.turno || turno?.nombre || "Sin turno",
                entrada: marca?.entrada || "",
                salida: marca?.salida || "",
                atraso: marca?.atraso || 0,
                estado
            };

        });

}

function renderizarTablaAsistencia() {

    const tabla = document.getElementById("tablaAsistencia");

    if (!tabla) return;

    const fecha = document.getElementById("fechaAsistencia").value;

    if (!fecha) {

        tabla.innerHTML = vacioPersonal(
            6, "Selecciona una fecha."
        );

        return;

    }

    const buscar = document.getElementById(
        "buscarAsistencia"
    ).value.toLowerCase();

    const estado = document.getElementById(
        "estadoAsistencia"
    ).value;

    const lista = obtenerFilasAsistencia(fecha).filter(a =>
        a.nombre.toLowerCase().includes(buscar) &&
        (!estado || a.estado === estado)
    );

    tabla.innerHTML = lista.length
        ? lista.map(a => `

            <tr>

                <td>${textoSeguro(a.nombre)}</td>

                <td>${textoSeguro(a.turno)}</td>

                <td>${formatoHoraPersonal(a.entrada)}</td>

                <td>${formatoHoraPersonal(a.salida)}</td>

                <td>${a.atraso} min</td>

                <td>${estadoPersonalHTML(a.estado)}</td>

            </tr>

        `).join("")
        : vacioPersonal(6, "No se encontraron registros.");

}


// =====================================
// JUSTIFICACIONES
// =====================================

function renderizarJustificacionesPersonal() {

    document.getElementById("contenidoPersonal")
        .innerHTML = `

        <article class="emp-panel">

            <h3>Justificaciones de asistencia</h3>

            <p class="emp-descripcion">
                Registra y revisa las justificaciones
                de atrasos y ausencias.
            </p>

            <div class="tabla-contenedor">

                <table>

                    <thead>
                        <tr>
                            <th>Empleado</th>
                            <th>Fecha</th>
                            <th>Tipo</th>
                            <th>Motivo</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>

                    <tbody>

                        ${justificacionesPersonal.length
                            ? justificacionesPersonal.map(j => `

                                <tr>

                                    <td>${textoSeguro(j.empleado)}</td>

                                    <td>${textoSeguro(j.fecha)}</td>

                                    <td>${textoSeguro(j.tipo)}</td>

                                    <td>${textoSeguro(j.motivo)}</td>

                                    <td>${estadoPersonalHTML(j.estado)}</td>

                                    <td>

                                        ${j.estado === "Pendiente" ? `

                                            <button class="emp-accion"
                                                title="Aprobar"
                                                onclick="resolverJustificacion(${j.id}, 'Aprobada')">

                                                <i class="fa-solid fa-check"></i>

                                            </button>

                                            <button class="emp-accion"
                                                title="Rechazar"
                                                onclick="resolverJustificacion(${j.id}, 'Rechazada')">

                                                <i class="fa-solid fa-xmark"></i>

                                            </button>

                                        ` : "Revisada"}

                                    </td>

                                </tr>

                            `).join("")
                            : vacioPersonal(
                                6, "No hay justificaciones registradas."
                            )}

                    </tbody>

                </table>

            </div>

        </article>

    `;

}

function abrirFormularioJustificacion() {

    abrirModalPersonal("Nueva justificación", `

        <form onsubmit="guardarJustificacionPersonal(event)">

            <div class="emp-modal-body">

                <div class="emp-campo">

                    <label>Empleado</label>

                    <select id="justEmpleado" required>

                        <option value="">Seleccionar empleado</option>

                        ${empleados.map(e => `
                            <option value="${e.id}">
                                ${textoSeguro(e.nombre)}
                            </option>
                        `).join("")}

                    </select>

                </div>

                <div class="emp-dos-columnas">

                    <div class="emp-campo">

                        <label>Fecha</label>

                        <input type="date"
                            id="justFecha"
                            value="${fechaPersonalActual()}"
                            max="${fechaPersonalActual()}"
                            required>

                    </div>

                    <div class="emp-campo">

                        <label>Tipo de incidencia</label>

                        <select id="justTipo">
                            <option>Atraso</option>
                            <option>Ausente</option>
                        </select>

                    </div>

                </div>

                <div class="emp-campo">

                    <label>Motivo de la justificación</label>

                    <textarea id="justMotivo"
                        required></textarea>

                </div>

                <div class="emp-error"
                    id="errorPersonal">
                </div>

            </div>

            <div class="emp-modal-footer">

                <button type="button"
                    class="emp-boton-secundario"
                    onclick="cerrarModalPersonal()">

                    Cancelar

                </button>

                <button type="submit"
                    class="emp-boton">

                    Guardar justificación

                </button>

            </div>

        </form>

    `);

}

function guardarJustificacionPersonal(event) {

    event.preventDefault();

    const empleadoId = Number(
        document.getElementById("justEmpleado").value
    );

    const empleado = empleados.find(e => e.id === empleadoId);

    const fecha = document.getElementById("justFecha").value;

    const tipo = document.getElementById("justTipo").value;

    const motivo = document.getElementById(
        "justMotivo"
    ).value.trim();

    if (!empleado || !fecha || !motivo ||
        fecha > fechaPersonalActual()) {

        errorPersonal("Completa todos los campos.");

        return;

    }

    const incidencia = obtenerFilasAsistencia(fecha).find(
        a => a.empleadoId === empleadoId
    );

    if (!incidencia || incidencia.estado !== tipo) {

        errorPersonal(
            "No existe una incidencia de ese tipo para la fecha seleccionada."
        );

        return;

    }

    if (justificacionesPersonal.some(j =>
        j.empleadoId === empleadoId &&
        j.fecha === fecha &&
        j.tipo === tipo &&
        j.estado !== "Rechazada"
    )) {

        errorPersonal("Ya existe una justificación para esta incidencia.");

        return;

    }

    justificacionesPersonal.push({

        id: nuevoIdPersonal(justificacionesPersonal),

        empleadoId,

        empleado: empleado.nombre,

        fecha,

        tipo,

        motivo,

        estado: "Pendiente",

        fechaRegistro: new Date().toISOString()

    });

    guardarDatosPersonal();

    cerrarModalPersonal();

    renderizarJustificacionesPersonal();

    mensajeInventario("Justificación registrada.");

}

function resolverJustificacion(id, estado) {

    const j = justificacionesPersonal.find(x => x.id === id);

    if (!j || j.estado !== "Pendiente") return;

    confirmarAccionPersonal(
        "Revisar justificación",
        "¿Deseas " +
            (estado === "Aprobada" ? "aprobar" : "rechazar") +
            " esta justificación?",
        () => {

            j.estado = estado;

            j.fechaRevision = new Date().toISOString();

            guardarDatosPersonal();

            cerrarModalPersonal();

            renderizarJustificacionesPersonal();

            actualizarIndicadoresPersonal();

        }
    );

}


// =====================================
// SINCRONIZACIÓN ENTRE PESTAÑAS
// =====================================

window.addEventListener("storage", event => {

    if (!Object.values(CLAVES_PERSONAL).includes(event.key)) {

        return;

    }

    empleados = leerDatosPersonal(
        CLAVES_PERSONAL.empleados,
        empleadosInicialesPersonal
    );

    turnosPersonal = leerDatosPersonal(
        CLAVES_PERSONAL.turnos,
        turnosInicialesPersonal
    );

    asistenciaPersonal = leerDatosPersonal(
        CLAVES_PERSONAL.asistencia
    );

    justificacionesPersonal = leerDatosPersonal(
        CLAVES_PERSONAL.justificaciones
    );

    actualizarIndicadoresPersonal();

    if (pestanaPersonalActual === "asistencia") {

        renderizarTablaAsistencia();

    }

});

console.log("Corrales Restaurant: gestión de personal activa.");
