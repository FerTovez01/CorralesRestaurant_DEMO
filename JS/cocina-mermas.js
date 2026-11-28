
// =====================================
// MERMAS - COCINA
// CORRALES RESTAURANT
// =====================================

const MOTIVOS_MERMA_COCINA = [
    "Vencimiento",
    "Deterioro",
    "Error de preparación",
    "Derrame",
    "Contaminación",
    "Daño de almacenamiento",
    "Otros"
];

function obtenerMermasCocina() {

    return leerRegistrosCocina("corrales_mermas");

}

function obtenerInsumosMermaCocina() {

    return leerRegistrosCocina("corrales_inventario")
        .filter(i => i.activo && Number(i.existencia) > 0);

}

function obtenerResponsablesMermaCocina() {

    return leerRegistrosCocina("corrales_empleados")
        .filter(e => e.activo && e.cargo === "Cocina");

}

function obtenerTurnosMermaCocina() {

    return leerRegistrosCocina("corrales_turnos")
        .filter(t => t.activo);

}

function codigoMermaCocina(id) {

    return "MER-" + String(id).padStart(4, "0");

}

function renderizarMermasCocina() {

    document.getElementById("moduloDinamico").innerHTML = `

        <div class="cm-encabezado">

            <div>
                <h1>Registro de mermas</h1>
                <p>Control de desperdicios de Cocina.</p>
            </div>

            <button class="cm-boton"
                onclick="abrirFormularioMermaCocina()">

                <i class="fa-solid fa-plus"></i>
                Nueva merma

            </button>

        </div>

        <div class="cm-indicadores"
            id="indicadoresMermasCocina">
        </div>

        <article class="cm-panel">

            <h3>Historial de mermas</h3>

            <p class="cm-descripcion">
                Consulta los desperdicios registrados
                durante las operaciones del restaurante.
            </p>

            <div class="cm-filtros">

                <div class="cm-buscador">

                    <i class="fa-solid fa-magnifying-glass"></i>

                    <input id="cmBuscar"
                        placeholder="Buscar insumo o responsable..."
                        oninput="renderizarTablaMermasCocina()">

                </div>

                <select id="cmMotivoFiltro"
                    onchange="renderizarTablaMermasCocina()">

                    <option value="">Todos los motivos</option>

                    ${MOTIVOS_MERMA_COCINA.map(m => `
                        <option value="${seguroPedido(m)}">
                            ${seguroPedido(m)}
                        </option>
                    `).join("")}

                </select>

                <input type="date"
                    id="cmFechaFiltro"
                    onchange="renderizarTablaMermasCocina()">

                <button class="cm-secundario"
                    onclick="limpiarFiltrosMermasCocina()">

                    <i class="fa-solid fa-filter-circle-xmark"></i>
                    Limpiar

                </button>

            </div>

            <p id="cmResultados"
                class="cm-descripcion">
            </p>

            <div class="tabla-contenedor">

                <table>

                    <thead>

                        <tr>
                            <th>Código</th>
                            <th>Fecha</th>
                            <th>Insumo</th>
                            <th>Cantidad</th>
                            <th>Motivo</th>
                            <th>Turno</th>
                            <th>Responsable</th>
                            <th>Acciones</th>
                        </tr>

                    </thead>

                    <tbody id="tablaMermasCocina"></tbody>

                </table>

            </div>

            <div class="cm-aviso">

                <i class="fa-solid fa-circle-info"></i>

                <span>
                    Los registros de mermas actualizan
                    las existencias del inventario y pueden
                    ser consultados desde Administración.
                </span>

            </div>

        </article>

        <dialog id="modalMermaCocina"
            class="cm-modal">
        </dialog>

    `;

    actualizarMermasCocina();

}

function actualizarMermasCocina() {

    if (!document.getElementById("tablaMermasCocina")) {
        return;
    }

    actualizarIndicadoresMermasCocina();
    renderizarTablaMermasCocina();

}

function actualizarIndicadoresMermasCocina() {

    const hoy = fechaLocalCocina();

    const mermas = obtenerMermasCocina()
        .filter(m => fechaRegistroCocina(m.fecha) === hoy);

    const insumos = new Set(
        mermas.map(m => m.insumoId)
    );

    const costo = mermas.reduce(
        (total, m) => total + (Number(m.total) || 0),
        0
    );

    const tarjetas = [

        {
            titulo: "Mermas hoy",
            valor: mermas.length,
            icono: "fa-trash-can"
        },

        {
            titulo: "Insumos afectados",
            valor: insumos.size,
            icono: "fa-boxes-stacked"
        },

        {
            titulo: "Costo de mermas hoy",
            valor: monedaPedido(costo),
            icono: "fa-wallet"
        }

    ];

    document.getElementById(
        "indicadoresMermasCocina"
    ).innerHTML = tarjetas.map(t => `

        <article class="cm-tarjeta">

            <i class="fa-solid ${t.icono}"></i>
            <p>${t.titulo}</p>
            <h2>${t.valor}</h2>

        </article>

    `).join("");

}


function renderizarTablaMermasCocina() {

    const tabla = document.getElementById(
        "tablaMermasCocina"
    );

    if (!tabla) return;

    const buscar = document.getElementById(
        "cmBuscar"
    ).value.trim().toLowerCase();

    const motivo = document.getElementById(
        "cmMotivoFiltro"
    ).value;

    const fecha = document.getElementById(
        "cmFechaFiltro"
    ).value;

    const registros = obtenerMermasCocina()

        .filter(m => {

            const texto = [
                codigoMermaCocina(m.id),
                m.insumo,
                m.responsable
            ].join(" ").toLowerCase();

            return (
                (!buscar || texto.includes(buscar)) &&
                (!motivo || m.motivo === motivo) &&
                (!fecha ||
                    fechaRegistroCocina(m.fecha) === fecha)
            );

        })

        .sort((a, b) => Number(b.id) - Number(a.id));

    document.getElementById(
        "cmResultados"
    ).textContent = `${registros.length} registro(s).`;

    if (!registros.length) {

        tabla.innerHTML = `

            <tr>
                <td colspan="8" class="cm-vacio">

                    <i class="fa-solid fa-trash-can"></i>

                    No existen registros de mermas.

                </td>
            </tr>

        `;

        return;

    }

    tabla.innerHTML = registros.map(m => `

        <tr>

            <td class="cm-codigo">
                ${codigoMermaCocina(m.id)}
            </td>

            <td>
                ${seguroPedido(m.fecha)}
            </td>

            <td>
                ${seguroPedido(m.insumo)}
            </td>

            <td>
                ${Number(m.cantidad)}
                ${seguroPedido(m.unidad)}
            </td>

            <td>
                <span class="cm-motivo">
                    ${seguroPedido(m.motivo)}
                </span>
            </td>

            <td>${seguroPedido(m.turno)}</td>

            <td>${seguroPedido(m.responsable)}</td>

            <td>

                <button class="cm-secundario"
                    title="Ver detalle"
                    onclick="verDetalleMermaCocina(${Number(m.id)})">

                    <i class="fa-solid fa-eye"></i>

                </button>

            </td>

        </tr>

    `).join("");

}


function limpiarFiltrosMermasCocina() {

    document.getElementById("cmBuscar").value = "";
    document.getElementById("cmMotivoFiltro").value = "";

    const fecha = document.getElementById("cmFechaFiltro");

    if (fecha._flatpickr) {
        fecha._flatpickr.clear();
    } else {
        fecha.value = "";
    }

    if (typeof sincronizarSelectoresCR === "function") {
        sincronizarSelectoresCR();
    }

    renderizarTablaMermasCocina();

}

function abrirModalMermaCocina(titulo, contenido) {

    const modal = document.getElementById(
        "modalMermaCocina"
    );

    modal.innerHTML = `

        <div class="cm-modal-header">

            <h2>${seguroPedido(titulo)}</h2>

            <button class="cm-cerrar"
                type="button"
                aria-label="Cerrar"
                onclick="cerrarModalMermaCocina()">

                <i class="fa-solid fa-xmark"></i>

            </button>

        </div>

        ${contenido}

    `;

    if (!modal.open) {
        modal.showModal();
    }

}

function cerrarModalMermaCocina() {

    const modal = document.getElementById(
        "modalMermaCocina"
    );

    if (modal?.open) {
        modal.close();
    }

}


function abrirFormularioMermaCocina() {

    const insumos = obtenerInsumosMermaCocina();
    const empleados = obtenerResponsablesMermaCocina();
    const turnos = obtenerTurnosMermaCocina();

    if (!insumos.length || !empleados.length || !turnos.length) {

        mensajeCocina(
            "Debes contar con insumos disponibles, empleados de Cocina y turnos activos en Administración.",
            "warning"
        );

        return;

    }

    abrirModalMermaCocina(

        "Registrar nueva merma",

        `

        <form id="formMermaCocina"
            onsubmit="guardarMermaCocina(event)">

            <div class="cm-modal-body">

                <div class="cm-campo">

                    <label for="cmInsumo">Insumo</label>

                    <select id="cmInsumo"
                        required
                        onchange="actualizarExistenciasMermaCocina()">

                        <option value="">
                            Seleccionar insumo
                        </option>

                        ${insumos.map(i => `

                            <option value="${Number(i.id)}">
                                ${seguroPedido(i.nombre)}
                            </option>

                        `).join("")}

                    </select>

                </div>

                <div class="cm-existencias">

                    <div>

                        <small>Existencia disponible</small>
                        <strong id="cmExistencia">0</strong>

                    </div>

                    <div>

                        <small>Existencia resultante</small>
                        <strong id="cmExistenciaFinal">0</strong>

                    </div>

                </div>

                <div class="cm-dos-columnas">

                    <div class="cm-campo">

                        <label for="cmCantidad">Cantidad</label>

                        <input type="number"
                            id="cmCantidad"
                            min="0.001"
                            step="0.001"
                            required
                            placeholder="0.00"
                            oninput="actualizarExistenciasMermaCocina()">

                    </div>

                    <div class="cm-campo">

                        <label for="cmUnidad">Unidad de medida</label>

                        <input id="cmUnidad" readonly>

                    </div>

                </div>

                <div class="cm-dos-columnas">

                    <div class="cm-campo">

                        <label for="cmMotivo">Motivo</label>

                        <select id="cmMotivo" required>

                            <option value="">Seleccionar</option>

                            ${MOTIVOS_MERMA_COCINA.map(m => `

                                <option value="${seguroPedido(m)}">
                                    ${seguroPedido(m)}
                                </option>

                            `).join("")}

                        </select>

                    </div>

                    <div class="cm-campo">

                        <label for="cmTurno">Turno</label>

                        <select id="cmTurno" required>

                            <option value="">Seleccionar turno</option>

                            ${turnos.map(t => `

                                <option value="${Number(t.id)}">
                                    ${seguroPedido(t.nombre)}
                                </option>

                            `).join("")}

                        </select>

                    </div>

                </div>

                <div class="cm-dos-columnas">

                    <div class="cm-campo">

                        <label for="cmResponsable">Responsable</label>

                        <select id="cmResponsable" required>

                            <option value="">Seleccionar empleado</option>

                            ${empleados.map(e => `

                                <option value="${Number(e.id)}">
                                    ${seguroPedido(e.nombre)}
                                </option>

                            `).join("")}

                        </select>

                    </div>

                    <div class="cm-campo">

                        <label for="cmFecha">Fecha</label>

                        <input type="date"
                            id="cmFecha"
                            value="${fechaLocalCocina()}"
                            max="${fechaLocalCocina()}"
                            required>

                    </div>

                </div>

                <div class="cm-campo">

                    <label for="cmObservaciones">Observaciones</label>

                    <textarea id="cmObservaciones"
                        maxlength="500"
                        placeholder="Descripción del desperdicio..."></textarea>

                </div>

                <div class="cm-aviso">

                    <i class="fa-solid fa-circle-info"></i>

                    La cantidad registrada se descontará
                    automáticamente del inventario.

                </div>

                <div class="cm-error" id="cmError"></div>

            </div>

            <div class="cm-modal-footer">

                <button type="button"
                    class="cm-secundario"
                    onclick="cerrarModalMermaCocina()">

                    Cancelar

                </button>

                <button type="submit"
                    id="cmGuardar"
                    class="cm-boton">

                    <i class="fa-solid fa-floppy-disk"></i>
                    Registrar merma

                </button>

            </div>

        </form>

        `

    );

}

function actualizarExistenciasMermaCocina() {

    const id = Number(
        document.getElementById("cmInsumo").value
    );

    const insumo = obtenerInsumosMermaCocina()
        .find(i => Number(i.id) === id);

    const campoCantidad = document.getElementById(
        "cmCantidad"
    );

    const cantidad = Number(campoCantidad.value) || 0;

    const existencia = insumo
        ? Number(insumo.existencia)
        : 0;

    const unidad = insumo?.unidad || "";

    const resultado = Number(
        (existencia - cantidad).toFixed(3)
    );

    document.getElementById("cmUnidad").value = unidad;

    document.getElementById(
        "cmExistencia"
    ).textContent = `${existencia} ${unidad}`;

    const existenciaFinal = document.getElementById(
        "cmExistenciaFinal"
    );

    existenciaFinal.textContent = `${resultado} ${unidad}`;

    existenciaFinal.style.color = resultado < 0
        ? "#B3261E"
        : "#761B13";

    campoCantidad.max = existencia;

    document.getElementById("cmGuardar").disabled =
        !insumo || resultado < 0;

}

function mostrarErrorMermaCocina(mensaje) {

    const error = document.getElementById("cmError");

    if (!error) return;

    error.textContent = mensaje;
    error.classList.add("visible");

}

function guardarMermaCocina(event) {

    event.preventDefault();

    const valor = id =>
        document.getElementById(id).value.trim();

    const idInsumo = Number(valor("cmInsumo"));
    const cantidad = Number(valor("cmCantidad"));
    const motivo = valor("cmMotivo");
    const fecha = valor("cmFecha");
    const observaciones = valor("cmObservaciones");

    const turno = obtenerTurnosMermaCocina()
        .find(t => Number(t.id) === Number(valor("cmTurno")));

    const empleado = obtenerResponsablesMermaCocina()
        .find(e => Number(e.id) === Number(valor("cmResponsable")));

    // Leer nuevamente los registros actualizados.

    const inventario = leerRegistrosCocina(
        "corrales_inventario"
    );

    const mermas = obtenerMermasCocina();

    const movimientos = leerRegistrosCocina(
        "corrales_movimientos"
    );

    const insumo = inventario.find(
        i => Number(i.id) === idInsumo
    );

    // VALIDACIONES

    if (!insumo || !insumo.activo) {

        mostrarErrorMermaCocina(
            "Selecciona un insumo disponible."
        );

        return;

    }

    if (!Number.isFinite(cantidad) || cantidad <= 0) {

        mostrarErrorMermaCocina(
            "Ingresa una cantidad mayor que cero."
        );

        return;

    }

    if (cantidad > Number(insumo.existencia)) {

        mostrarErrorMermaCocina(
            "La cantidad supera las existencias disponibles."
        );

        return;

    }

    if (!MOTIVOS_MERMA_COCINA.includes(motivo)) {

        mostrarErrorMermaCocina(
            "Selecciona un motivo válido."
        );

        return;

    }

    if (!turno || !empleado) {

        mostrarErrorMermaCocina(
            "Selecciona el turno y el responsable."
        );

        return;

    }

    if (!fecha || fecha > fechaLocalCocina()) {

        mostrarErrorMermaCocina(
            "Selecciona una fecha válida."
        );

        return;

    }

    if (motivo === "Otros" && !observaciones) {

        mostrarErrorMermaCocina(
            "Describe el motivo en las observaciones."
        );

        return;

    }

    // CALCULAR EXISTENCIAS

    const existenciaAnterior = Number(insumo.existencia);

    const existenciaActual = Number(
        (existenciaAnterior - cantidad).toFixed(3)
    );

    const costoUnitario = Number(insumo.costo) || 0;

    const total = Number(
        (cantidad * costoUnitario).toFixed(2)
    );

    const id = Math.max(
        0,
        ...mermas.map(m => Number(m.id) || 0)
    ) + 1;

    const fechaRegistro = new Date().toISOString();

    // REGISTRO DE MERMA

    const nuevaMerma = {

        id: id,
        fecha: fecha,

        insumoId: Number(insumo.id),
        insumo: insumo.nombre,
        unidad: insumo.unidad,

        cantidad: cantidad,
        motivo: motivo,

        turno: turno.nombre,

        responsable: empleado.nombre,
        responsableId: empleado.id,

        observaciones: observaciones,

        costoUnitario: costoUnitario,
        total: total,

        existenciaAnterior: existenciaAnterior,
        existenciaActual: existenciaActual,

        fechaRegistro: fechaRegistro,
        origen: "Cocina"

    };

    // MOVIMIENTO DE INVENTARIO

    const movimiento = {

        insumoId: Number(insumo.id),
        nombre: insumo.nombre,

        fecha: fechaRegistro,

        tipo: "Salida por merma",

        cantidad: cantidad,
        anterior: existenciaAnterior,
        actual: existenciaActual,

        motivo: codigoMermaCocina(id) + " - " + motivo,

        responsable: empleado.nombre,
        mermaId: id

    };

    // ACTUALIZAR REGISTROS

    insumo.existencia = existenciaActual;

    mermas.push(nuevaMerma);
    movimientos.push(movimiento);

    // RESPALDO TEMPORAL

    const claves = [
        "corrales_inventario",
        "corrales_mermas",
        "corrales_movimientos"
    ];

    const respaldo = claves.map(clave => ({
        clave: clave,
        valor: localStorage.getItem(clave)
    }));

    try {

        localStorage.setItem(
            "corrales_inventario",
            JSON.stringify(inventario)
        );

        localStorage.setItem(
            "corrales_mermas",
            JSON.stringify(mermas)
        );

        localStorage.setItem(
            "corrales_movimientos",
            JSON.stringify(movimientos)
        );

    } catch (error) {

        respaldo.forEach(r => {

            if (r.valor === null) {
                localStorage.removeItem(r.clave);
            } else {
                localStorage.setItem(r.clave, r.valor);
            }

        });

        mostrarErrorMermaCocina(
            "No fue posible guardar el registro."
        );

        return;

    }

    cerrarModalMermaCocina();

    actualizarMermasCocina();

    sincronizarDatosCocina();

    window.dispatchEvent(
        new Event("mermasActualizadas")
    );

    mensajeCocina(
        "Merma registrada correctamente.",
        "success"
    );

}

function campoDetalleMermaCocina(etiqueta, valor) {

    return `

        <div class="cm-detalle">

            <small>${seguroPedido(etiqueta)}</small>

            <strong>
                ${seguroPedido(String(valor ?? "No registrado"))}
            </strong>

        </div>

    `;

}

function verDetalleMermaCocina(id) {

    const merma = obtenerMermasCocina()
        .find(m => Number(m.id) === Number(id));

    if (!merma) return;

    abrirModalMermaCocina(

        "Detalle de merma",

        `

        <div class="cm-modal-body">

            <div class="cm-dos-columnas">

                ${campoDetalleMermaCocina(
                    "Código",
                    codigoMermaCocina(merma.id)
                )}

                ${campoDetalleMermaCocina(
                    "Fecha",
                    merma.fecha
                )}

                ${campoDetalleMermaCocina(
                    "Insumo",
                    merma.insumo
                )}

                ${campoDetalleMermaCocina(
                    "Cantidad",
                    merma.cantidad + " " + merma.unidad
                )}

                ${campoDetalleMermaCocina(
                    "Motivo",
                    merma.motivo
                )}

                ${campoDetalleMermaCocina(
                    "Turno",
                    merma.turno
                )}

                ${campoDetalleMermaCocina(
                    "Responsable",
                    merma.responsable
                )}

                ${campoDetalleMermaCocina(
                    "Costo de merma",
                    monedaPedido(merma.total)
                )}

                ${campoDetalleMermaCocina(
                    "Existencia anterior",
                    merma.existenciaAnterior + " " + merma.unidad
                )}

                ${campoDetalleMermaCocina(
                    "Existencia resultante",
                    merma.existenciaActual + " " + merma.unidad
                )}

            </div>

            <div class="cm-aviso">

                <i class="fa-solid fa-note-sticky"></i>

                <div>

                    <strong>Observaciones</strong>

                    <br>

                    ${seguroPedido(
                        merma.observaciones || "Sin observaciones"
                    )}

                </div>

            </div>

        </div>

        <div class="cm-modal-footer">

            <button class="cm-secundario"
                onclick="cerrarModalMermaCocina()">

                Cerrar

            </button>

        </div>

        `

    );

}

function sincronizarMermasCocina() {

    if (
        typeof moduloCocinaActual !== "undefined" &&
        moduloCocinaActual === "mermas"
    ) {

        actualizarMermasCocina();

    }

}

window.addEventListener("storage", event => {

    if (
        event.key === "corrales_mermas" ||
        event.key === "corrales_inventario" ||
        event.key === null
    ) {

        sincronizarMermasCocina();

    }

});

window.addEventListener(
    "mermasActualizadas",
    sincronizarMermasCocina
);

console.log(
    "Corrales Restaurant: mermas de Cocina activas."
);
