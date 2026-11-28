
// =====================================
// PORTAL DE EMPLEADOS
// CORRALES RESTAURANT
// =====================================

const CLAVES_ASISTENCIA = {

    empleados: "corrales_empleados",

    turnos: "corrales_turnos",

    asistencia: "corrales_asistencia",

    justificaciones: "corrales_justificaciones"

};

let pinAsistencia = "";

let empleadoIdentificado = null;


function leerAsistencia(clave) {

    try {

        const datos = JSON.parse(

            localStorage.getItem(clave) || "[]"

        );

        return Array.isArray(datos) ? datos : [];

    } catch {

        return [];

    }

}


function obtenerEmpleadosAsistencia() {

    return leerAsistencia(CLAVES_ASISTENCIA.empleados);

}


function obtenerTurnosAsistencia() {

    return leerAsistencia(CLAVES_ASISTENCIA.turnos);

}


function obtenerMarcacionesAsistencia() {

    return leerAsistencia(CLAVES_ASISTENCIA.asistencia);

}


function guardarMarcacionesAsistencia(registros) {

    localStorage.setItem(

        CLAVES_ASISTENCIA.asistencia,

        JSON.stringify(registros)

    );

    window.dispatchEvent(

        new Event("asistenciaActualizada")

    );

}


function seguroAsistencia(valor) {

    return String(valor ?? "")

        .replace(/&/g, "&amp;")

        .replace(/</g, "&lt;")

        .replace(/>/g, "&gt;")

        .replace(/"/g, "&quot;")

        .replace(/'/g, "&#39;");

}

function fechaLocalAsistencia(fecha = new Date()) {

    const anio = fecha.getFullYear();

    const mes = String(

        fecha.getMonth() + 1

    ).padStart(2, "0");

    const dia = String(

        fecha.getDate()

    ).padStart(2, "0");

    return `${anio}-${mes}-${dia}`;

}


function horaLocalAsistencia(fecha = new Date()) {

    return [

        fecha.getHours(),

        fecha.getMinutes(),

        fecha.getSeconds()

    ].map(n => String(n).padStart(2, "0")).join(":");

}


function actualizarRelojAsistencia() {

    const ahora = new Date();

    document.getElementById(

        "asHora"

    ).textContent = horaLocalAsistencia(ahora);

    document.getElementById(

        "asFecha"

    ).textContent = ahora.toLocaleDateString(

        "es-HN",

        {

            weekday: "long",

            day: "numeric",

            month: "long",

            year: "numeric"

        }

    );

}


function obtenerTurnoEmpleadoAsistencia(empleado) {

    return obtenerTurnosAsistencia().find(t =>

        Number(t.id) === Number(empleado.turnoId)

    );

}


function minutosHoraAsistencia(hora) {

    const [h, m] = String(hora).split(":").map(Number);

    return h * 60 + m;

}


function fechaJornadaAsistencia(turno, ahora = new Date()) {

    const fecha = new Date(ahora);

    const entrada = minutosHoraAsistencia(turno.entrada);

    const salida = minutosHoraAsistencia(turno.salida);

    const actual =

        ahora.getHours() * 60 + ahora.getMinutes();

    if (salida < entrada && actual < salida) {

        fecha.setDate(fecha.getDate() - 1);

    }

    return fechaLocalAsistencia(fecha);

}


function calcularAtrasoAsistencia(turno, fecha, ahora) {

    const inicio = new Date(

        fecha + "T" + turno.entrada + ":00"

    );

    const minutos = Math.max(

        0,

        Math.floor((ahora - inicio) / 60000)

    );

    const tolerancia = Number(turno.tolerancia) || 0;

    return minutos > tolerancia ? minutos : 0;

}


function diaLaboralAsistencia(turno, fecha) {

    const dia = new Date(

        fecha + "T12:00:00"

    ).getDay();

    const indice = (dia + 6) % 7;

    return !Array.isArray(turno.dias) ||

        turno.dias.includes(indice);

}


function formatoHoraAsistencia(valor) {

    if (!valor) return "—";

    if (/^\d{2}:\d{2}/.test(valor)) {

        return valor.slice(0, 5);

    }

    const fecha = new Date(valor);

    if (Number.isNaN(fecha.getTime())) return "—";

    return fecha.toLocaleTimeString("es-HN", {

        hour: "2-digit",

        minute: "2-digit"

    });

}
function actualizarPINAsistencia() {

    document.querySelectorAll(

        ".as-digito"

    ).forEach((digito, indice) => {

        const completo = indice < pinAsistencia.length;

        digito.textContent = completo ? "●" : "";

        digito.classList.toggle(

            "completo",

            completo

        );

    });

}


function mostrarErrorAsistencia(mensaje) {

    const error = document.getElementById("asError");

    error.textContent = mensaje;

    error.hidden = false;

}


function limpiarErrorAsistencia() {

    document.getElementById("asError").hidden = true;

}


function ingresarTeclaAsistencia(tecla) {

    limpiarErrorAsistencia();

    if (tecla === "C") {

        pinAsistencia = "";

    } else if (tecla === "borrar") {

        pinAsistencia = pinAsistencia.slice(0, -1);

    } else if (

        /^\d$/.test(tecla) &&

        pinAsistencia.length < 4

    ) {

        pinAsistencia += tecla;

    }

    actualizarPINAsistencia();

}


document.querySelectorAll(

    "[data-tecla]"

).forEach(boton => {

    boton.addEventListener("click", () => {

        ingresarTeclaAsistencia(boton.dataset.tecla);

    });

});


function identificarEmpleadoAsistencia() {

    if (pinAsistencia.length !== 4) {

        mostrarErrorAsistencia(

            "Ingresa los cuatro dígitos de tu PIN."

        );

        return;

    }

    const empleado = obtenerEmpleadosAsistencia().find(e =>

        e.activo &&

        String(e.pin) === pinAsistencia

    );

    if (!empleado) {

        mostrarErrorAsistencia(

            "PIN incorrecto o empleado inactivo."

        );

        pinAsistencia = "";

        actualizarPINAsistencia();

        return;

    }

    empleadoIdentificado = empleado;

    pinAsistencia = "";

    actualizarPINAsistencia();

    limpiarErrorAsistencia();

    document.getElementById(

        "asIdentificacion"

    ).hidden = true;

    document.getElementById(

        "asPanelEmpleado"

    ).hidden = false;

    renderizarPanelEmpleadoAsistencia();

}


document.getElementById(

    "asIdentificar"

).addEventListener(

    "click",

    identificarEmpleadoAsistencia

);


document.addEventListener("keydown", event => {

    if (empleadoIdentificado) return;

    if (/^\d$/.test(event.key)) {

        event.preventDefault();

        ingresarTeclaAsistencia(event.key);

    } else if (event.key === "Backspace") {

        event.preventDefault();

        ingresarTeclaAsistencia("borrar");

    } else if (event.key === "Escape") {

        ingresarTeclaAsistencia("C");

    } else if (event.key === "Enter") {

        event.preventDefault();

        identificarEmpleadoAsistencia();

    }

});

function obtenerMarcaActualAsistencia(empleado, turno) {

    const registros = obtenerMarcacionesAsistencia()

        .filter(a =>

            Number(a.empleadoId) === Number(empleado.id)

        );

    const abierta = registros

        .filter(a => a.entrada && !a.salida)

        .sort((a, b) => Number(b.id) - Number(a.id))[0];

    if (abierta) return abierta;

    if (!turno) return null;

    const fecha = fechaJornadaAsistencia(turno);

    return registros.find(a => a.fecha === fecha) || null;

}


function estadoHTMLAsistencia(estado) {

    const clases = {

        "Puntual": "as-verde",

        "Presente": "as-verde",

        "Atraso": "as-amarillo",

        "Ausente": "as-rojo",

        "Justificado": "as-verde",

        "Pendiente": "as-neutral"

    };

    return `

        <span class="as-estado ${clases[estado] || "as-neutral"}">

            ${seguroAsistencia(estado)}

        </span>

    `;

}


function datoHTMLAsistencia(etiqueta, valor) {

    return `

        <div class="as-dato">

            <span>${seguroAsistencia(etiqueta)}</span>

            <strong>${seguroAsistencia(valor)}</strong>

        </div>

    `;

}


function renderizarPanelEmpleadoAsistencia() {

    if (!empleadoIdentificado) return;

    const empleado = obtenerEmpleadosAsistencia().find(e =>

        Number(e.id) === Number(empleadoIdentificado.id)

    );

    if (!empleado || !empleado.activo) {

        cerrarSesionAsistencia();

        return;

    }

    empleadoIdentificado = empleado;

    const turno = obtenerTurnoEmpleadoAsistencia(empleado);

    const marca = obtenerMarcaActualAsistencia(

        empleado,

        turno

    );

    const completado = Boolean(marca?.entrada && marca?.salida);

    const entradaRegistrada = Boolean(marca?.entrada);

    const fecha = turno

        ? fechaJornadaAsistencia(turno)

        : "";

    const descanso = turno

        ? !diaLaboralAsistencia(turno, fecha)

        : false;

    const bloqueado = completado ||

        (!entradaRegistrada &&

            (!turno || !turno.activo || descanso));

    document.getElementById(

        "asPanelEmpleado"

    ).innerHTML = `

        <div class="as-avatar">

            <i class="fa-solid fa-user"></i>

        </div>

        <h2>${seguroAsistencia(empleado.nombre)}</h2>

        <p class="as-subtitulo">

            ${seguroAsistencia(empleado.cargo)}

            · EMP-${String(empleado.id).padStart(3, "0")}

        </p>

        <div style="margin-top:15px">

            ${estadoHTMLAsistencia(marca?.estado || "Pendiente")}

        </div>

        <div class="as-datos">

            ${datoHTMLAsistencia(

                "Turno",

                turno?.nombre || "Sin turno"

            )}

            ${datoHTMLAsistencia(

                "Horario",

                turno

                    ? turno.entrada + " - " + turno.salida

                    : "No asignado"

            )}

            ${datoHTMLAsistencia(

                "Tolerancia",

                (turno?.tolerancia || 0) + " minutos"

            )}

            ${datoHTMLAsistencia(

                "Fecha de jornada",

                marca?.fecha || fecha || "—"

            )}

        </div>

        <div class="as-marcaciones">

            <div class="as-marca-hora">

                <i class="fa-solid fa-right-to-bracket"></i>

                <small>Entrada</small>

                <strong>

                    ${formatoHoraAsistencia(marca?.entrada)}

                </strong>

            </div>

            <div class="as-marca-hora">

                <i class="fa-solid fa-right-from-bracket"></i>

                <small>Salida</small>

                <strong>

                    ${formatoHoraAsistencia(marca?.salida)}

                </strong>

            </div>

        </div>

        ${marca?.atraso > 0 ? `

            <div class="as-aviso">

                <i class="fa-solid fa-clock"></i>

                Llegada tardía: ${Number(marca.atraso)} minutos.

            </div>

        ` : ""}

        ${completado ? `

            <div class="as-aviso">

                <i class="fa-solid fa-circle-check"></i>

                Tu jornada ya fue completada.

            </div>

        ` : ""}

        ${descanso && !entradaRegistrada ? `

            <div class="as-aviso">

                Hoy no tienes una jornada programada.

            </div>

        ` : ""}

        <button class="as-boton"

            onclick="registrarMarcaAsistencia()"

            ${bloqueado ? "disabled" : ""}>

            <i class="fa-solid fa-clock"></i>

            ${completado

                ? "Jornada completada"

                : entradaRegistrada

                    ? "Registrar salida"

                    : "Registrar entrada"}

        </button>

        <button class="as-secundario"

            onclick="verHistorialAsistencia()">

            <i class="fa-solid fa-clock-rotate-left"></i>

            Consultar mi asistencia

        </button>

        <button class="as-secundario"

            onclick="cerrarSesionAsistencia()">

            <i class="fa-solid fa-right-from-bracket"></i>

            Finalizar sesión

        </button>

    `;

}


async function confirmarAsistencia(titulo, texto) {

    if (typeof Swal === "undefined") {

        return confirm(texto);

    }

    const resultado = await Swal.fire({

        title: titulo,

        text: texto,

        icon: "question",

        iconColor: "#C5A059",

        showCancelButton: true,

        confirmButtonColor: "#761B13",

        cancelButtonColor: "#777777",

        confirmButtonText: "Confirmar",

        cancelButtonText: "Cancelar"

    });

    return resultado.isConfirmed;

}


function mensajeAsistencia(titulo, texto, icono = "success") {

    if (typeof Swal !== "undefined") {

        return Swal.fire({

            title: titulo,

            text: texto,

            icon: icono,

            confirmButtonColor: "#761B13"

        });

    }

    alert(titulo + "\n" + texto);

}


async function registrarMarcaAsistencia() {

    if (!empleadoIdentificado) return;

    const empleadoId = empleadoIdentificado.id;

    const turno = obtenerTurnoEmpleadoAsistencia(

        empleadoIdentificado

    );

    const marca = obtenerMarcaActualAsistencia(

        empleadoIdentificado,

        turno

    );

    if (marca?.salida) return;

    const esSalida = Boolean(marca?.entrada);

    const confirmado = await confirmarAsistencia(

        esSalida ? "Registrar salida" : "Registrar entrada",

        esSalida

            ? "¿Deseas finalizar tu jornada laboral?"

            : "¿Deseas registrar el inicio de tu jornada?"

    );

    if (!confirmado) return;

    try {

        const empleado = obtenerEmpleadosAsistencia().find(e =>

            Number(e.id) === Number(empleadoId) && e.activo

        );

        if (!empleado) {

            throw new Error("Empleado no disponible.");

        }

        const turnoActual = obtenerTurnoEmpleadoAsistencia(

            empleado

        );

        const marcaActual = obtenerMarcaActualAsistencia(

            empleado,

            turnoActual

        );

        if (marcaActual?.salida ||

            Boolean(marcaActual?.entrada) !== esSalida) {

            throw new Error(

                "La marcación cambió. Actualiza tu información."

            );

        }

        const registros = obtenerMarcacionesAsistencia();

        const ahora = new Date();

        if (esSalida) {

            const indice = registros.findIndex(a =>

                Number(a.id) === Number(marcaActual.id)

            );

            if (indice === -1) {

                throw new Error("No existe una entrada registrada.");

            }

            registros[indice].salida = ahora.toISOString();

            registros[indice].fechaActualizacion =

                ahora.toISOString();

            registros[indice].horasTrabajadas = Number(

                Math.max(

                    0,

                    (ahora - new Date(registros[indice].entrada))

                    / 3600000

                ).toFixed(2)

            );

        } else {

            if (!turnoActual || !turnoActual.activo) {

                throw new Error("No tienes un turno activo.");

            }

            const fecha = fechaJornadaAsistencia(

                turnoActual,

                ahora

            );

            if (!diaLaboralAsistencia(turnoActual, fecha)) {

                throw new Error(

                    "No tienes una jornada programada para hoy."

                );

            }

            const atraso = calcularAtrasoAsistencia(

                turnoActual,

                fecha,

                ahora

            );

            const id = Math.max(

                0,

                ...registros.map(a => Number(a.id) || 0)

            ) + 1;

            registros.push({

                id,

                empleadoId: empleado.id,

                empleado: empleado.nombre,

                fecha,

                turnoId: turnoActual.id,

                turno: turnoActual.nombre,

                horarioEntrada: turnoActual.entrada,

                horarioSalida: turnoActual.salida,

                entrada: ahora.toISOString(),

                salida: "",

                atraso,

                estado: atraso > 0 ? "Atraso" : "Puntual",

                horasTrabajadas: 0,

                fechaRegistro: ahora.toISOString()

            });

        }

        guardarMarcacionesAsistencia(registros);

        renderizarPanelEmpleadoAsistencia();

        await mensajeAsistencia(

            esSalida ? "Salida registrada" : "Entrada registrada",

            empleado.nombre + ", tu marcación fue registrada a las " +

            horaLocalAsistencia(ahora) + "."

        );

    } catch (error) {

        mensajeAsistencia(

            "No fue posible registrar",

            error.message,

            "error"

        );

        renderizarPanelEmpleadoAsistencia();

    }

}

function verHistorialAsistencia() {

    if (!empleadoIdentificado) return;

    const registros = obtenerMarcacionesAsistencia()

        .filter(a =>

            Number(a.empleadoId) ===

            Number(empleadoIdentificado.id)

        )

        .sort((a, b) =>

            String(b.fecha).localeCompare(String(a.fecha))

        );

    const justificaciones = leerAsistencia(

        CLAVES_ASISTENCIA.justificaciones

    );

    document.getElementById(

        "asContenidoHistorial"

    ).innerHTML = `

        <h3 style="color:#761B13">

            ${seguroAsistencia(empleadoIdentificado.nombre)}

        </h3>

        <p class="as-subtitulo">

            Consulta de marcaciones personales.

        </p>

        <table class="as-tabla">

            <thead>

                <tr>

                    <th>Fecha</th>

                    <th>Turno</th>

                    <th>Entrada</th>

                    <th>Salida</th>

                    <th>Atraso</th>

                    <th>Horas</th>

                    <th>Estado</th>

                </tr>

            </thead>

            <tbody>

                ${registros.length

                    ? registros.map(a => {

                        const justificado = justificaciones.some(j =>

                            Number(j.empleadoId) ===

                            Number(a.empleadoId) &&

                            j.fecha === a.fecha &&

                            j.estado === "Aprobada"

                        );

                        const estado =

                            justificado && a.estado === "Atraso"

                                ? "Justificado"

                                : a.estado;

                        return `

                            <tr>

                                <td>${seguroAsistencia(a.fecha)}</td>

                                <td>${seguroAsistencia(a.turno)}</td>

                                <td>${formatoHoraAsistencia(a.entrada)}</td>

                                <td>${formatoHoraAsistencia(a.salida)}</td>

                                <td>${Number(a.atraso) || 0} min</td>

                                <td>

                                    ${a.salida

                                        ? Number(a.horasTrabajadas || 0).toFixed(2)

                                        : "—"}

                                </td>

                                <td>${estadoHTMLAsistencia(estado)}</td>

                            </tr>

                        `;

                    }).join("")

                    : `

                        <tr>

                            <td colspan="7" class="as-vacio">

                                No existen marcaciones registradas.

                            </td>

                        </tr>

                    `}

            </tbody>

        </table>

    `;

    document.getElementById(

        "asModalHistorial"

    ).showModal();

}


document.getElementById(

    "asCerrarHistorial"

).addEventListener("click", () => {

    document.getElementById(

        "asModalHistorial"

    ).close();

});

function cerrarSesionAsistencia() {

    empleadoIdentificado = null;

    pinAsistencia = "";

    actualizarPINAsistencia();

    limpiarErrorAsistencia();

    const modal = document.getElementById(

        "asModalHistorial"

    );

    if (modal.open) modal.close();

    document.getElementById(

        "asPanelEmpleado"

    ).innerHTML = "";

    document.getElementById(

        "asPanelEmpleado"

    ).hidden = true;

    document.getElementById(

        "asIdentificacion"

    ).hidden = false;

}


// SINCRONIZACIÓN ENTRE PESTAÑAS

window.addEventListener("storage", event => {

    if (

        event.key === CLAVES_ASISTENCIA.empleados ||

        event.key === CLAVES_ASISTENCIA.turnos ||

        event.key === CLAVES_ASISTENCIA.asistencia ||

        event.key === CLAVES_ASISTENCIA.justificaciones ||

        event.key === null

    ) {

        if (empleadoIdentificado) {

            renderizarPanelEmpleadoAsistencia();

        }

    }

});


// INICIALIZACIÓN

actualizarRelojAsistencia();

actualizarPINAsistencia();

setInterval(

    actualizarRelojAsistencia,

    1000

);


console.log(

    "Corrales Restaurant: portal de empleados activo."

);
