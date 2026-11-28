
// =====================================
// CONTEOS DE TURNO - COCINA
// CORRALES RESTAURANT
// =====================================

const CLAVE_CONTEOS_COCINA = "corrales_conteos";

let detallesConteoCocina = [];

function obtenerConteosCocina() {

    return leerRegistrosCocina(CLAVE_CONTEOS_COCINA);

}

function obtenerInsumosConteoCocina() {

    return leerRegistrosCocina("corrales_inventario")
        .filter(i => i.activo);

}

function obtenerEmpleadosConteoCocina() {

    return leerRegistrosCocina("corrales_empleados")
        .filter(e => e.activo && e.cargo === "Cocina");

}

function obtenerTurnosConteoCocina() {

    return leerRegistrosCocina("corrales_turnos")
        .filter(t => t.activo);

}

function codigoConteoCocina(id) {

    return "CON-" + String(id).padStart(3, "0");

}

function estadoConteoHTMLCocina(estado) {

    const clases = {
        "Conciliado": "ct-conciliado",
        "Con diferencias": "ct-diferencias",
        "Pendiente": "ct-pendiente"
    };

    return `
        <span class="ct-estado ${clases[estado] || ""}">
            ${seguroPedido(estado)}
        </span>
    `;

}

function redondearConteoCocina(valor) {

    return Number(Number(valor).toFixed(3));

}

function renderizarConteosCocina() {

    document.getElementById("moduloDinamico").innerHTML = `

        <div class="ct-encabezado">

            <div>

                <h1>Conteos de turno</h1>

                <p>
                    Control y verificación de existencias físicas.
                </p>

            </div>

            <button class="ct-boton"
                onclick="abrirFormularioConteoCocina()">

                <i class="fa-solid fa-plus"></i>

                Nuevo conteo

            </button>

        </div>

        <div id="indicadoresConteosCocina"
            class="ct-indicadores">
        </div>

        <article class="ct-panel">

            <h3>Historial de conteos</h3>

            <p class="ct-descripcion">

                Consulta los conteos realizados
                durante los cambios de turno.

            </p>

            <div class="ct-filtros">

                <div class="ct-buscador">

                    <i class="fa-solid fa-magnifying-glass"></i>

                    <input id="ctBuscar"
                        placeholder="Buscar código o empleado..."
                        oninput="renderizarTablaConteosCocina()">

                </div>

                <select id="ctEstadoFiltro"
                    onchange="renderizarTablaConteosCocina()">

                    <option value="">Todos los estados</option>

                    <option value="Pendiente">Pendiente</option>

                    <option value="Conciliado">Conciliado</option>

                    <option value="Con diferencias">
                        Con diferencias
                    </option>

                </select>

                <input type="date"
                    id="ctFechaFiltro"
                    onchange="renderizarTablaConteosCocina()">

                <button class="ct-secundario"
                    onclick="limpiarFiltrosConteosCocina()">

                    <i class="fa-solid fa-filter-circle-xmark"></i>

                    Limpiar

                </button>

            </div>

            <p id="ctResultados"
                class="ct-descripcion">
            </p>

            <div class="tabla-contenedor">

                <table>

                    <thead>

                        <tr>
                            <th>Código</th>
                            <th>Fecha</th>
                            <th>Turno</th>
                            <th>Saliente</th>
                            <th>Entrante</th>
                            <th>Diferencias</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>

                    </thead>

                    <tbody id="tablaConteosCocina">
                    </tbody>

                </table>

            </div>

            <div class="ct-aviso">

                <i class="fa-solid fa-circle-info"></i>

                Los conteos permiten identificar diferencias
                de inventario. Los ajustes de existencias
                corresponden a Administración.

            </div>

        </article>

        <dialog id="modalConteoCocina"
            class="ct-modal">
        </dialog>

    `;

    actualizarConteosCocina();

}

function actualizarConteosCocina() {

    if (!document.getElementById("tablaConteosCocina")) {
        return;
    }

    actualizarIndicadoresConteosCocina();

    renderizarTablaConteosCocina();

}


function actualizarIndicadoresConteosCocina() {

    const registros = obtenerConteosCocina();

    const hoy = registros.filter(c =>
        fechaRegistroCocina(c.fecha) === fechaLocalCocina()
    );

    const tarjetas = [

        {
            titulo: "Conteos hoy",
            valor: hoy.length,
            icono: "fa-clipboard-list"
        },

        {
            titulo: "Pendientes",
            valor: registros.filter(c =>
                c.estado === "Pendiente"
            ).length,
            icono: "fa-clock"
        },

        {
            titulo: "Conciliados hoy",
            valor: hoy.filter(c =>
                c.estado === "Conciliado"
            ).length,
            icono: "fa-circle-check"
        },

        {
            titulo: "Con diferencias hoy",
            valor: hoy.filter(c =>
                c.estado === "Con diferencias"
            ).length,
            icono: "fa-triangle-exclamation"
        }

    ];

    document.getElementById(
        "indicadoresConteosCocina"
    ).innerHTML = tarjetas.map(t => `

        <article class="ct-tarjeta">

            <i class="fa-solid ${t.icono}"></i>

            <p>${t.titulo}</p>

            <h2>${t.valor}</h2>

        </article>

    `).join("");

}


function renderizarTablaConteosCocina() {

    const tabla = document.getElementById(
        "tablaConteosCocina"
    );

    if (!tabla) return;

    const buscar = document.getElementById(
        "ctBuscar"
    ).value.trim().toLowerCase();

    const estado = document.getElementById(
        "ctEstadoFiltro"
    ).value;

    const fecha = document.getElementById(
        "ctFechaFiltro"
    ).value;

    const registros = obtenerConteosCocina()

        .filter(c => {

            const texto = [

                codigoConteoCocina(c.id),
                c.saliente,
                c.entrante,
                c.turno

            ].join(" ").toLowerCase();

            return (

                (!buscar || texto.includes(buscar)) &&

                (!estado || c.estado === estado) &&

                (!fecha || c.fecha === fecha)

            );

        })

        .sort((a, b) => Number(b.id) - Number(a.id));

    document.getElementById(
        "ctResultados"
    ).textContent = `${registros.length} conteo(s).`;

    if (!registros.length) {

        tabla.innerHTML = `

            <tr>

                <td colspan="8" class="ct-vacio">

                    <i class="fa-solid fa-boxes-stacked"></i>

                    No existen conteos registrados.

                </td>

            </tr>

        `;

        return;

    }

    tabla.innerHTML = registros.map(c => `

        <tr>

            <td class="ct-codigo">
                ${codigoConteoCocina(c.id)}
            </td>

            <td>${seguroPedido(c.fecha)}</td>

            <td>${seguroPedido(c.turno)}</td>

            <td>${seguroPedido(c.saliente)}</td>

            <td>${seguroPedido(c.entrante)}</td>

            <td>${Number(c.diferentes) || 0}</td>

            <td>${estadoConteoHTMLCocina(c.estado)}</td>

            <td>

                <button class="ct-secundario"
                    title="Ver detalle"
                    onclick="verDetalleConteoCocina(${Number(c.id)})">

                    <i class="fa-solid fa-eye"></i>

                </button>

                ${c.estado === "Pendiente" ? `

                    <button class="ct-secundario"
                        title="Continuar conteo"
                        onclick="abrirFormularioConteoCocina(${Number(c.id)})">

                        <i class="fa-solid fa-pen"></i>

                    </button>

                ` : ""}

            </td>

        </tr>

    `).join("");

}


function limpiarFiltrosConteosCocina() {

    document.getElementById("ctBuscar").value = "";

    document.getElementById("ctEstadoFiltro").value = "";

    const fecha = document.getElementById("ctFechaFiltro");

    if (fecha._flatpickr) {

        fecha._flatpickr.clear();

    } else {

        fecha.value = "";

    }

    if (typeof sincronizarSelectoresCR === "function") {

        sincronizarSelectoresCR();

    }

    renderizarTablaConteosCocina();

}

function abrirModalConteoCocina(titulo, contenido) {

    const modal = document.getElementById(
        "modalConteoCocina"
    );

    modal.innerHTML = `

        <div class="ct-modal-header">

            <h2>${seguroPedido(titulo)}</h2>

            <button class="ct-cerrar"
                type="button"
                aria-label="Cerrar"
                onclick="cerrarModalConteoCocina()">

                <i class="fa-solid fa-xmark"></i>

            </button>

        </div>

        ${contenido}

    `;

    if (!modal.open) {

        modal.showModal();

    }

}


function cerrarModalConteoCocina() {

    const modal = document.getElementById(
        "modalConteoCocina"
    );

    if (modal?.open) {

        modal.close();

    }

}


function abrirFormularioConteoCocina(id = null) {

    const registro = id === null

        ? null

        : obtenerConteosCocina().find(c =>
            Number(c.id) === Number(id)
        );

    if (id !== null &&
        (!registro || registro.estado !== "Pendiente")) {

        mensajeCocina(
            "El conteo ya no está disponible para edición.",
            "warning"
        );

        return;

    }

    const empleados = obtenerEmpleadosConteoCocina();

    const turnos = obtenerTurnosConteoCocina();

    const insumos = obtenerInsumosConteoCocina();

    if (
        empleados.length < 2 ||
        !turnos.length ||
        (!registro && !insumos.length)
    ) {

        mensajeCocina(

            "Debes tener insumos, turnos activos y al menos dos empleados de Cocina registrados.",

            "warning"

        );

        return;

    }

    detallesConteoCocina = registro

        ? JSON.parse(JSON.stringify(registro.detalles || []))

        : insumos.map(i => ({

            insumoId: Number(i.id),

            nombre: i.nombre,

            unidad: i.unidad,

            esperado: Number(i.existencia),

            contado: null,

            costo: Number(i.costo) || 0

        }));

    const opcionesEmpleados = seleccionado =>

        empleados.map(e => `

            <option value="${Number(e.id)}"

                ${Number(seleccionado) === Number(e.id)
                    ? "selected"
                    : ""}>

                ${seguroPedido(e.nombre)}

            </option>

        `).join("");

    abrirModalConteoCocina(

        registro ? "Continuar conteo" : "Nuevo conteo físico",

        `

        <form id="formConteoCocina"
            onsubmit="event.preventDefault()">

            <div class="ct-modal-body">

                <div class="ct-dos-columnas">

                    <div class="ct-campo">

                        <label for="ctFecha">Fecha</label>

                        <input type="date"
                            id="ctFecha"
                            value="${seguroPedido(registro?.fecha || fechaLocalCocina())}"
                            max="${fechaLocalCocina()}"
                            required>

                    </div>

                    <div class="ct-campo">

                        <label for="ctTurno">Turno saliente</label>

                        <select id="ctTurno" required>

                            <option value="">Seleccionar turno</option>

                            ${turnos.map(t => `

                                <option value="${Number(t.id)}"

                                    ${registro?.turno === t.nombre
                                        ? "selected"
                                        : ""}>

                                    ${seguroPedido(t.nombre)}

                                </option>

                            `).join("")}

                        </select>

                    </div>

                    <div class="ct-campo">

                        <label for="ctSaliente">

                            Empleado saliente

                        </label>

                        <select id="ctSaliente" required>

                            <option value="">Seleccionar empleado</option>

                            ${opcionesEmpleados(registro?.salienteId)}

                        </select>

                    </div>

                    <div class="ct-campo">

                        <label for="ctEntrante">

                            Empleado entrante

                        </label>

                        <select id="ctEntrante" required>

                            <option value="">Seleccionar empleado</option>

                            ${opcionesEmpleados(registro?.entranteId)}

                        </select>

                    </div>

                </div>

                <div class="ct-subtitulo">

                    <h3>Conteo físico de insumos</h3>

                    <button type="button"
                        class="ct-secundario"
                        onclick="igualarExistenciasConteoCocina()">

                        <i class="fa-solid fa-equals"></i>

                        Igualar al inventario

                    </button>

                </div>

                <div class="tabla-contenedor">

                    <table>

                        <thead>

                            <tr>

                                <th>Insumo</th>
                                <th>Unidad</th>
                                <th>Existencia sistema</th>
                                <th>Conteo físico</th>
                                <th>Diferencia</th>
                                <th>Valor faltante</th>

                            </tr>

                        </thead>

                        <tbody id="ctTablaFisica">
                        </tbody>

                    </table>

                </div>

                <div class="ct-resumen">

                    <div class="ct-resumen-item">

                        <small>Insumos contabilizados</small>

                        <strong id="ctContabilizados">0</strong>

                    </div>

                    <div class="ct-resumen-item">

                        <small>Insumos con diferencias</small>

                        <strong id="ctDiferentes">0</strong>

                    </div>

                    <div class="ct-resumen-item">

                        <small>Valor de faltantes</small>

                        <strong id="ctFaltantes">L 0.00</strong>

                    </div>

                </div>

                <div class="ct-campo">

                    <label for="ctObservaciones">

                        Observaciones

                    </label>

                    <textarea id="ctObservaciones"
                        maxlength="500"
                        placeholder="Justificación de las diferencias...">${seguroPedido(registro?.observaciones || "")}</textarea>

                </div>

                <div class="ct-confirmacion">

                    <h3>

                        <i class="fa-solid fa-user-check"></i>

                        Confirmación del cambio de turno

                    </h3>

                    <div class="ct-dos-columnas">

                        <div class="ct-campo">

                            <label for="ctPinSaliente">

                                PIN empleado saliente

                            </label>

                            <input type="password"
                                id="ctPinSaliente"
                                class="ct-pin"
                                maxlength="4"
                                inputmode="numeric"
                                autocomplete="off"
                                placeholder="••••">

                        </div>

                        <div class="ct-campo">

                            <label for="ctPinEntrante">

                                PIN empleado entrante

                            </label>

                            <input type="password"
                                id="ctPinEntrante"
                                class="ct-pin"
                                maxlength="4"
                                inputmode="numeric"
                                autocomplete="off"
                                placeholder="••••">

                        </div>

                    </div>

                    <p class="ct-descripcion">

                        Ambos empleados deben confirmar
                        el conteo mediante su PIN de demostración.

                    </p>

                </div>

                <div class="ct-aviso">

                    <i class="fa-solid fa-circle-info"></i>

                    El conteo no modifica automáticamente
                    las existencias del inventario.

                </div>

                <div id="ctError" class="ct-error"></div>

            </div>

            <div class="ct-modal-footer">

                <button type="button"
                    class="ct-secundario"
                    onclick="cerrarModalConteoCocina()">

                    Cancelar

                </button>

                <button type="button"
                    class="ct-secundario"
                    onclick="guardarConteoCocina(false, ${id === null ? "null" : Number(id)})">

                    <i class="fa-solid fa-floppy-disk"></i>

                    Guardar pendiente

                </button>

                <button type="button"
                    class="ct-boton"
                    onclick="guardarConteoCocina(true, ${id === null ? "null" : Number(id)})">

                    <i class="fa-solid fa-check-double"></i>

                    Confirmar conteo

                </button>

            </div>

        </form>

        `

    );

    renderizarTablaFisicaCocina();

}

function calcularDetalleConteoCocina(detalle) {

    if (detalle.contado === null) {

        return {
            diferencia: null,
            valorFaltante: 0
        };

    }

    const diferencia = redondearConteoCocina(

        Number(detalle.contado) -
        Number(detalle.esperado)

    );

    const valorFaltante = Number(

        (
            Math.max(0, -diferencia) *
            Number(detalle.costo)
        ).toFixed(2)

    );

    return {

        diferencia,
        valorFaltante

    };

}


function claseDiferenciaConteoCocina(diferencia) {

    if (diferencia === null) return "";

    if (diferencia < 0) return "ct-negativo";

    if (diferencia > 0) return "ct-positivo";

    return "ct-correcto";

}


function textoDiferenciaConteoCocina(diferencia) {

    if (diferencia === null) return "—";

    return diferencia > 0

        ? "+" + diferencia

        : String(diferencia);

}


function renderizarTablaFisicaCocina() {

    document.getElementById(
        "ctTablaFisica"
    ).innerHTML = detallesConteoCocina.map((d, i) => {

        const calculo = calcularDetalleConteoCocina(d);

        return `

            <tr>

                <td>

                    <strong>${seguroPedido(d.nombre)}</strong>

                </td>

                <td>${seguroPedido(d.unidad)}</td>

                <td>${Number(d.esperado)}</td>

                <td>

                    <input type="number"
                        class="ct-cantidad"
                        id="ctCantidad${i}"
                        min="0"
                        step="0.001"
                        placeholder="0.00"
                        value="${d.contado === null ? "" : Number(d.contado)}"
                        oninput="actualizarCantidadConteoCocina(${i}, this.value)">

                </td>

                <td id="ctDiferencia${i}"
                    class="${claseDiferenciaConteoCocina(calculo.diferencia)}">

                    ${textoDiferenciaConteoCocina(calculo.diferencia)}

                </td>

                <td id="ctValor${i}">

                    ${monedaPedido(calculo.valorFaltante)}

                </td>

            </tr>

        `;

    }).join("");

    actualizarResumenConteoCocina();

}


function actualizarCantidadConteoCocina(indice, valor) {

    const numero = Number(valor);

    const detalle = detallesConteoCocina[indice];

    if (!detalle) return;

    detalle.contado =

        valor.trim() === "" ||
        !Number.isFinite(numero) ||
        numero < 0

            ? null

            : redondearConteoCocina(numero);

    const calculo = calcularDetalleConteoCocina(detalle);

    const diferencia = document.getElementById(
        "ctDiferencia" + indice
    );

    diferencia.textContent = textoDiferenciaConteoCocina(
        calculo.diferencia
    );

    diferencia.className = claseDiferenciaConteoCocina(
        calculo.diferencia
    );

    document.getElementById(
        "ctValor" + indice
    ).textContent = monedaPedido(calculo.valorFaltante);

    actualizarResumenConteoCocina();

}


function actualizarResumenConteoCocina() {

    const contabilizados = detallesConteoCocina.filter(

        d => d.contado !== null

    ).length;

    const calculos = detallesConteoCocina.map(

        calcularDetalleConteoCocina

    );

    const diferentes = calculos.filter(c =>

        c.diferencia !== null &&
        c.diferencia !== 0

    ).length;

    const faltantes = calculos.reduce(

        (total, c) => total + c.valorFaltante,

        0

    );

    document.getElementById(
        "ctContabilizados"
    ).textContent =

        `${contabilizados}/${detallesConteoCocina.length}`;

    document.getElementById(
        "ctDiferentes"
    ).textContent = diferentes;

    document.getElementById(
        "ctFaltantes"
    ).textContent = monedaPedido(faltantes);

}


function igualarExistenciasConteoCocina() {

    if (!confirm(

        "¿Deseas igualar todas las cantidades físicas a las existencias registradas en el sistema?"

    )) return;

    detallesConteoCocina.forEach(d => {

        d.contado = Number(d.esperado);

    });

    renderizarTablaFisicaCocina();

}

function mostrarErrorConteoCocina(mensaje) {

    const error = document.getElementById("ctError");

    if (!error) return;

    error.textContent = mensaje;

    error.classList.add("visible");

    error.scrollIntoView({

        behavior: "smooth",

        block: "nearest"

    });

}


function obtenerDatosConteoCocina(confirmar) {

    const valor = id =>
        document.getElementById(id).value.trim();

    const fecha = valor("ctFecha");

    const turno = obtenerTurnosConteoCocina().find(t =>

        Number(t.id) === Number(valor("ctTurno"))

    );

    const empleados = obtenerEmpleadosConteoCocina();

    const saliente = empleados.find(e =>

        Number(e.id) === Number(valor("ctSaliente"))

    );

    const entrante = empleados.find(e =>

        Number(e.id) === Number(valor("ctEntrante"))

    );

    const observaciones = valor("ctObservaciones");

    if (!fecha || fecha > fechaLocalCocina()) {

        throw new Error("Selecciona una fecha válida.");

    }

    if (!turno) {

        throw new Error("Selecciona el turno saliente.");

    }

    if (!saliente || !entrante) {

        throw new Error(

            "Selecciona los empleados entrante y saliente."

        );

    }

    if (Number(saliente.id) === Number(entrante.id)) {

        throw new Error(

            "Los empleados deben ser diferentes."

        );

    }

    if (!detallesConteoCocina.length) {

        throw new Error("No existen insumos para contabilizar.");

    }

    // Verificar los valores ingresados.

    detallesConteoCocina.forEach((d, i) => {

        const campo = document.getElementById(
            "ctCantidad" + i
        );

        if (campo.value.trim() === "") {

            d.contado = null;

            return;

        }

        const cantidad = Number(campo.value);

        if (!Number.isFinite(cantidad) || cantidad < 0) {

            throw new Error(

                "Cantidad inválida para " + d.nombre + "."

            );

        }

        d.contado = redondearConteoCocina(cantidad);

    });

    const detalles = detallesConteoCocina.map(d => ({

        ...d,

        ...calcularDetalleConteoCocina(d)

    }));

    const diferentes = detalles.filter(d =>

        d.diferencia !== null &&
        d.diferencia !== 0

    ).length;

    const valorFaltantes = Number(

        detalles.reduce(

            (total, d) => total + d.valorFaltante,

            0

        ).toFixed(2)

    );

    if (confirmar) {

        if (detalles.some(d => d.contado === null)) {

            throw new Error(

                "Debes completar el conteo de todos los insumos."

            );

        }

        if (diferentes > 0 && !observaciones) {

            throw new Error(

                "Debes justificar las diferencias encontradas."

            );

        }

        const pinSaliente = valor("ctPinSaliente");

        const pinEntrante = valor("ctPinEntrante");

        if (!/^\d{4}$/.test(pinSaliente) ||
            !/^\d{4}$/.test(pinEntrante)) {

            throw new Error(

                "Ingresa ambos PIN de cuatro dígitos."

            );

        }

        if (pinSaliente !== String(saliente.pin)) {

            throw new Error(

                "El PIN del empleado saliente es incorrecto."

            );

        }

        if (pinEntrante !== String(entrante.pin)) {

            throw new Error(

                "El PIN del empleado entrante es incorrecto."

            );

        }

    }

    return {

        fecha,

        turno: turno.nombre,

        salienteId: saliente.id,

        entranteId: entrante.id,

        saliente: saliente.nombre,

        entrante: entrante.nombre,

        observaciones,

        detalles,

        diferentes,

        valorFaltantes,

        estado: confirmar

            ? diferentes > 0

                ? "Con diferencias"

                : "Conciliado"

            : "Pendiente",

        confirmado: confirmar,

        fechaConfirmacion: confirmar

            ? new Date().toISOString()

            : null,

        origen: "Cocina"

    };

}

function guardarConteoCocina(confirmar, id = null) {

    try {

        const datos = obtenerDatosConteoCocina(confirmar);

        const registros = obtenerConteosCocina();

        if (id !== null) {

            const indice = registros.findIndex(c =>

                Number(c.id) === Number(id)

            );

            if (
                indice === -1 ||
                registros[indice].estado !== "Pendiente"
            ) {

                throw new Error(

                    "El conteo ya fue confirmado o no existe."

                );

            }

            registros[indice] = {

                ...registros[indice],

                ...datos,

                fechaActualizacion: new Date().toISOString()

            };

        } else {

            const nuevoId = Math.max(

                0,

                ...registros.map(c => Number(c.id) || 0)

            ) + 1;

            registros.push({

                id: nuevoId,

                ...datos,

                fechaRegistro: new Date().toISOString()

            });

        }

        localStorage.setItem(

            CLAVE_CONTEOS_COCINA,

            JSON.stringify(registros)

        );

        cerrarModalConteoCocina();

        actualizarConteosCocina();

        window.dispatchEvent(

            new Event("conteosActualizados")

        );

        mensajeCocina(

            confirmar

                ? datos.estado === "Conciliado"

                    ? "Conteo conciliado correctamente."

                    : "Conteo confirmado con diferencias."

                : "Conteo pendiente guardado correctamente.",

            "success"

        );

    } catch (error) {

        mostrarErrorConteoCocina(

            error.message ||

            "No fue posible guardar el conteo."

        );

    }

}

function campoDetalleConteoCocina(etiqueta, valor) {

    return `

        <div class="ct-detalle">

            <small>${seguroPedido(etiqueta)}</small>

            <strong>

                ${seguroPedido(String(valor ?? "No registrado"))}

            </strong>

        </div>

    `;

}


function verDetalleConteoCocina(id) {

    const conteo = obtenerConteosCocina().find(c =>

        Number(c.id) === Number(id)

    );

    if (!conteo) return;

    abrirModalConteoCocina(

        "Detalle del conteo",

        `

        <div class="ct-modal-body">

            <div class="ct-subtitulo">

                <h3>${codigoConteoCocina(conteo.id)}</h3>

                ${estadoConteoHTMLCocina(conteo.estado)}

            </div>

            <div class="ct-dos-columnas">

                ${campoDetalleConteoCocina(
                    "Fecha",
                    conteo.fecha
                )}

                ${campoDetalleConteoCocina(
                    "Turno",
                    conteo.turno
                )}

                ${campoDetalleConteoCocina(
                    "Empleado saliente",
                    conteo.saliente
                )}

                ${campoDetalleConteoCocina(
                    "Empleado entrante",
                    conteo.entrante
                )}

                ${campoDetalleConteoCocina(
                    "Confirmación",
                    conteo.fechaConfirmacion
                        ? fechaHoraPedido(conteo.fechaConfirmacion)
                        : "Pendiente"
                )}

                ${campoDetalleConteoCocina(
                    "Insumos con diferencias",
                    conteo.diferentes || 0
                )}

            </div>

            <div class="ct-subtitulo">

                <h3>Detalle de existencias</h3>

            </div>

            <div class="tabla-contenedor">

                <table>

                    <thead>

                        <tr>
                            <th>Insumo</th>
                            <th>Unidad</th>
                            <th>Sistema</th>
                            <th>Físico</th>
                            <th>Diferencia</th>
                            <th>Valor faltante</th>
                        </tr>

                    </thead>

                    <tbody>

                        ${(conteo.detalles || []).map(d => {

                            const calculo =
                                calcularDetalleConteoCocina(d);

                            return `

                                <tr>

                                    <td>
                                        ${seguroPedido(d.nombre)}
                                    </td>

                                    <td>
                                        ${seguroPedido(d.unidad)}
                                    </td>

                                    <td>${Number(d.esperado)}</td>

                                    <td>
                                        ${d.contado === null
                                            ? "—"
                                            : Number(d.contado)}
                                    </td>

                                    <td class="${claseDiferenciaConteoCocina(calculo.diferencia)}">

                                        ${textoDiferenciaConteoCocina(calculo.diferencia)}

                                    </td>

                                    <td>

                                        ${monedaPedido(calculo.valorFaltante)}

                                    </td>

                                </tr>

                            `;

                        }).join("")}

                    </tbody>

                </table>

            </div>

            <div class="ct-resumen">

                <div class="ct-resumen-item">

                    <small>Insumos contabilizados</small>

                    <strong>

                        ${(conteo.detalles || []).filter(d =>
                            d.contado !== null
                        ).length}

                    </strong>

                </div>

                <div class="ct-resumen-item">

                    <small>Con diferencias</small>

                    <strong>${conteo.diferentes || 0}</strong>

                </div>

                <div class="ct-resumen-item">

                    <small>Valor de faltantes</small>

                    <strong>

                        ${monedaPedido(conteo.valorFaltantes || 0)}

                    </strong>

                </div>

            </div>

            <div class="ct-aviso">

                <strong>Observaciones</strong>

                <br>

                ${seguroPedido(
                    conteo.observaciones || "Sin observaciones"
                )}

            </div>

            ${conteo.confirmado ? `

                <div class="ct-aviso">

                    <i class="fa-solid fa-check-double"></i>

                    Conteo confirmado por ambos empleados.

                </div>

            ` : ""}

        </div>

        <div class="ct-modal-footer">

            <button class="ct-secundario"
                onclick="cerrarModalConteoCocina()">

                Cerrar

            </button>

            ${conteo.estado === "Pendiente" ? `

                <button class="ct-boton"
                    onclick="abrirFormularioConteoCocina(${Number(conteo.id)})">

                    <i class="fa-solid fa-pen"></i>

                    Continuar conteo

                </button>

            ` : ""}

        </div>

        `

    );

}

function sincronizarConteosCocina() {

    if (

        typeof moduloCocinaActual !== "undefined" &&

        moduloCocinaActual === "conteos"

    ) {

        actualizarConteosCocina();

    }

}


window.addEventListener("storage", event => {

    if (

        event.key === "corrales_conteos" ||

        event.key === "corrales_inventario" ||

        event.key === "corrales_empleados" ||

        event.key === "corrales_turnos" ||

        event.key === null

    ) {

        sincronizarConteosCocina();

    }

});


window.addEventListener(

    "conteosActualizados",

    sincronizarConteosCocina

);


console.log(

    "Corrales Restaurant: conteos de Cocina activos."

);
