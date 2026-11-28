
// ====================================
// DATOS DE CONTEOS DE TURNO
// CORRALES RESTAURANT
// ====================================


function obtenerTurnosConteo() {

    return turnosPersonal
        .filter(t => t.activo)
        .map(t => t.nombre);

}


// Empleados ficticios para la DEMO


// Empleados vinculados al módulo de personal

function obtenerEmpleadosConteo() {

    return empleados.filter(e =>
        e.activo && e.cargo === "Cocina"
    );

}

let conteos = JSON.parse(
    localStorage.getItem("corrales_conteos") || "[]"
);

let insumosConteoActual = [];

function guardarConteos() {
    localStorage.setItem(
        "corrales_conteos",
        JSON.stringify(conteos)
    );
}

function codigoConteo(id) {
    return "CON-" + String(id).padStart(3, "0");
}

function fechaConteoActual() {

    const fecha = new Date();

    return fecha.getFullYear() + "-" +
        String(fecha.getMonth() + 1).padStart(2, "0") + "-" +
        String(fecha.getDate()).padStart(2, "0");

}


function claseEstadoConteo(estado) {

    if (estado === "Conciliado") {
        return "con-conciliado";
    }

    if (estado === "Con diferencias") {
        return "con-diferencias";
    }

    return "con-pendiente";

}

function claseDiferenciaConteo(valor) {

    if (valor < 0) return "con-negativo";

    if (valor > 0) return "con-positivo";

    return "con-correcto";

}

function formatoDiferenciaConteo(valor) {

    return (valor > 0 ? "+" : "") +
        Number(valor.toFixed(3));

}


// ====================================
// PANTALLA PRINCIPAL
// ====================================

function renderizarConteos() {

    const contenedor =
        document.getElementById("moduloDinamico");

    contenedor.innerHTML = `

        <div class="con-encabezado">

            <div>
                <h1>Conteos de turno</h1>
                <p>
                    Conciliación de existencias y
                    control de diferencias.
                </p>
            </div>

            <button class="con-boton"
                onclick="abrirFormularioConteo()">

                <i class="fa-solid fa-plus"></i>
                Nuevo conteo

            </button>

        </div>

        <div class="con-indicadores"
            id="indicadoresConteos">
        </div>

        <article class="con-panel">

            <h3>Historial de conteos</h3>

            <p class="con-descripcion">
                Consulta los registros de entrega,
                recepción y conciliación de turnos.
            </p>

            <div class="con-filtros">

                <div class="con-buscador">

                    <i class="fa-solid fa-magnifying-glass"></i>

                    <input type="text"
                        id="buscarConteo"
                        placeholder="Buscar conteo o responsable..."
                        oninput="renderizarTablaConteos()">

                </div>

                <select id="filtroTurnoConteo"
                    onchange="renderizarTablaConteos()">

                    <option value="">Todos los turnos</option>

                    ${obtenerTurnosConteo().map(turno => `
                        <option value="${turno}">
                            ${turno}
                        </option>
                    `).join("")}

                </select>

                <select id="filtroEstadoConteo"
                    onchange="renderizarTablaConteos()">

                    <option value="">Todos los estados</option>
                    <option>Conciliado</option>
                    <option>Con diferencias</option>
                    <option>Pendiente</option>

                </select>

                <input type="date"
                    id="filtroFechaConteo"
                    onchange="renderizarTablaConteos()">

            </div>

            <div class="tabla-contenedor">

                <table class="con-tabla">

                    <thead>
                        <tr>
                            <th>Código</th>
                            <th>Fecha</th>
                            <th>Turno</th>
                            <th>Empleado saliente</th>
                            <th>Empleado entrante</th>
                            <th>Faltantes</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>

                    <tbody id="tablaConteos"></tbody>

                </table>

            </div>

        </article>

        <div class="con-aviso">

            <i class="fa-solid fa-circle-info"></i>

            Los conteos permiten identificar diferencias
            entre las existencias registradas y las
            cantidades físicas. Las diferencias no
            modifican automáticamente el inventario.

        </div>

        <dialog class="con-modal" id="modalConteo">
        </dialog>

    `;

    actualizarModuloConteos();

}


// ====================================
// ACTUALIZAR MÓDULO
// ====================================

function actualizarModuloConteos() {

    actualizarIndicadoresConteos();

    renderizarTablaConteos();

}


// ====================================
// INDICADORES
// ====================================

function actualizarIndicadoresConteos() {

    const contenedor =
        document.getElementById("indicadoresConteos");

    if (!contenedor) return;

    const realizados = conteos.filter(
        c => c.estado !== "Pendiente"
    ).length;

    const pendientes = conteos.filter(
        c => c.estado === "Pendiente"
    ).length;

    const revisados = conteos.filter(
        c => c.estado !== "Pendiente"
    );

    const insumosDiferentes = new Set(
        revisados.flatMap(c =>
            c.detalles
                .filter(d => d.diferencia !== 0)
                .map(d => d.insumoId)
        )
    ).size;

    const valorFaltantes = revisados.reduce(
        (total, c) => total + c.valorFaltantes,
        0
    );

    const tarjetas = [

        {
            icono: "fa-clipboard-check",
            titulo: "Conteos realizados",
            valor: realizados
        },

        {
            icono: "fa-clock",
            titulo: "Conteos pendientes",
            valor: pendientes
        },

        {
            icono: "fa-triangle-exclamation",
            titulo: "Insumos con diferencias",
            valor: insumosDiferentes
        },

        {
            icono: "fa-wallet",
            titulo: "Valor de faltantes",
            valor: moneda(valorFaltantes)
        }

    ];

    contenedor.innerHTML = tarjetas.map(t => `

        <div class="con-tarjeta">

            <div class="con-tarjeta-icono">
                <i class="fa-solid ${t.icono}"></i>
            </div>

            <p>${t.titulo}</p>

            <h2>${t.valor}</h2>

        </div>

    `).join("");

}


// ====================================
// HISTORIAL Y FILTROS
// ====================================

function renderizarTablaConteos() {

    const tabla =
        document.getElementById("tablaConteos");

    if (!tabla) return;

    const buscar =
        document.getElementById("buscarConteo")
            .value.toLowerCase().trim();

    const turno =
        document.getElementById("filtroTurnoConteo").value;

    const estado =
        document.getElementById("filtroEstadoConteo").value;

    const fecha =
        document.getElementById("filtroFechaConteo").value;

    const resultados = conteos.filter(c => {

        const texto = [
            codigoConteo(c.id),
            c.saliente,
            c.entrante
        ].join(" ").toLowerCase();

        return texto.includes(buscar) &&
            (!turno || c.turno === turno) &&
            (!estado || c.estado === estado) &&
            (!fecha || c.fecha === fecha);

    }).sort((a, b) =>
        b.fecha.localeCompare(a.fecha) || b.id - a.id
    );

    if (!resultados.length) {

        tabla.innerHTML = `

            <tr>
                <td colspan="8" class="con-vacio">

                    <i class="fa-solid fa-clipboard-list"></i>

                    No se encontraron conteos registrados.

                </td>
            </tr>

        `;

        return;

    }

    tabla.innerHTML = resultados.map(c => `

        <tr>

            <td class="con-codigo">
                ${codigoConteo(c.id)}
            </td>

            <td>${textoSeguro(c.fecha)}</td>

            <td>${textoSeguro(c.turno)}</td>

            <td>${textoSeguro(c.saliente)}</td>

            <td>${textoSeguro(c.entrante)}</td>

            <td class="${c.valorFaltantes > 0
                ? "con-negativo"
                : "con-correcto"}">

                ${c.estado === "Pendiente"
                    ? "—"
                    : moneda(c.valorFaltantes)}

            </td>

            <td>

                <span class="con-estado
                    ${claseEstadoConteo(c.estado)}">

                    ${c.estado}

                </span>

            </td>

            <td>

                <button class="con-accion"
                    title="Ver detalle"
                    onclick="verDetalleConteo(${c.id})">

                    <i class="fa-solid fa-eye"></i>

                </button>

                ${c.estado === "Pendiente" ? `

                    <button class="con-accion"
                        title="Completar conteo"
                        onclick="abrirFormularioConteo(${c.id})">

                        <i class="fa-solid fa-pen"></i>

                    </button>

                ` : ""}

            </td>

        </tr>

    `).join("");

}


// ====================================
// CONTROL DEL MODAL
// ====================================

function abrirModalConteo(titulo, contenido) {

    const modal =
        document.getElementById("modalConteo");

    modal.innerHTML = `

        <div class="con-modal-header">

            <h2>${titulo}</h2>

            <button class="con-cerrar"
                type="button"
                onclick="cerrarModalConteo()">

                <i class="fa-solid fa-xmark"></i>

            </button>

        </div>

        ${contenido}

    `;

    if (!modal.open) {
        modal.showModal();
    }

}

function cerrarModalConteo() {

    document.getElementById("modalConteo").close();

}


// ====================================
// FORMULARIO DE CONTEO
// ====================================

function abrirFormularioConteo(id = null) {

    const anterior = id === null
        ? null
        : conteos.find(c => c.id === id);

    if (id !== null &&
        (!anterior || anterior.estado !== "Pendiente")) {

        return;

    }

    // Captura de existencias registradas.

    insumosConteoActual = anterior
        ? anterior.detalles.map(d => ({ ...d }))
        : insumos.filter(i => i.activo).map(i => ({

            insumoId: i.id,
            nombre: i.nombre,
            unidad: i.unidad,
            esperado: Number(i.existencia),
            contado: null,
            costo: Number(i.costo)

        }));

    if (!insumosConteoActual.length) {

        mensajeInventario(
            "No existen insumos activos para contar."
        );

        return;

    }

    const opcionesEmpleados = seleccionado =>
        obtenerEmpleadosConteo().map(e => `

            <option value="${e.id}"
                ${Number(seleccionado) === e.id
                    ? "selected"
                    : ""}>

                ${textoSeguro(e.nombre)}

            </option>

        `).join("");

    abrirModalConteo(
        anterior ? "Completar conteo" : "Registrar conteo de turno",
        `

        <form id="formularioConteo"
            onsubmit="guardarNuevoConteo(event, ${id})">

            <div class="con-modal-body">

                <div class="con-aviso">

                    <i class="fa-solid fa-circle-info"></i>

                    Ingresa las cantidades físicas encontradas.
                    El sistema calculará automáticamente
                    las diferencias.

                </div>

                <div class="con-dos-columnas">

                    <div class="con-campo">

                        <label>Fecha del conteo</label>

                        <input type="date"
                            id="conteoFecha"
                            value="${anterior
                                ? anterior.fecha
                                : fechaConteoActual()}"
                            max="${fechaConteoActual()}"
                            required>

                    </div>

                    <div class="con-campo">

                        <label>Turno</label>

                        <select id="conteoTurno" required>

                            ${obtenerTurnosConteo().map(t => `

                                <option value="${t}"
                                    ${anterior?.turno === t
                                        ? "selected"
                                        : ""}>

                                    ${t}

                                </option>

                            `).join("")}

                        </select>

                    </div>

                    <div class="con-campo">

                        <label>Empleado saliente</label>

                        <select id="conteoSaliente" required>

                            <option value="">
                                Seleccionar empleado
                            </option>

                            ${opcionesEmpleados(
                                anterior?.salienteId
                            )}

                        </select>

                    </div>

                    <div class="con-campo">

                        <label>Empleado entrante</label>

                        <select id="conteoEntrante" required>

                            <option value="">
                                Seleccionar empleado
                            </option>

                            ${opcionesEmpleados(
                                anterior?.entranteId
                            )}

                        </select>

                    </div>

                </div>

                <h3 class="con-subtitulo">
                    Conteo físico de insumos
                </h3>

                <div class="tabla-contenedor">

                    <table class="con-tabla">

                        <thead>

                            <tr>
                                <th>Insumo</th>
                                <th>Esperado</th>
                                <th>Contado</th>
                                <th>Diferencia</th>
                                <th>Valor faltante</th>
                            </tr>

                        </thead>

                        <tbody>

                            ${insumosConteoActual.map((i, pos) => `

                                <tr>

                                    <td>

                                        <strong>
                                            ${textoSeguro(i.nombre)}
                                        </strong>

                                        <span class="con-unidad">
                                            ${textoSeguro(i.unidad)}
                                        </span>

                                    </td>

                                    <td>${i.esperado}</td>

                                    <td>

                                        <input type="number"
                                            class="con-cantidad"
                                            id="cantidadConteo${pos}"
                                            min="0"
                                            step="0.001"
                                            placeholder="0.00"
                                            value="${i.contado ?? ""}"
                                            oninput="calcularDiferenciasConteo()">

                                    </td>

                                    <td id="diferenciaConteo${pos}">
                                        —
                                    </td>

                                    <td id="valorConteo${pos}">
                                        —
                                    </td>

                                </tr>

                            `).join("")}

                        </tbody>

                    </table>

                </div>

                <div class="con-resumen">

                    <div>
                        <p>Insumos conciliados</p>
                        <h3 id="conteoConciliados">0</h3>
                    </div>

                    <div>
                        <p>Insumos con diferencias</p>
                        <h3 id="conteoDiferentes">0</h3>
                    </div>

                    <div>
                        <p>Valor de faltantes</p>
                        <h3 id="conteoFaltantes">L 0.00</h3>
                    </div>

                </div>

                <button type="button"
                    class="con-boton-secundario"
                    onclick="restablecerCantidadesConteo()">

                    <i class="fa-solid fa-rotate-left"></i>

                    Igualar al inventario

                </button>

                <h3 class="con-subtitulo">
                    Observaciones
                </h3>

                <div class="con-campo">

                    <textarea id="conteoObservaciones"
                        placeholder="Observaciones sobre las diferencias...">${textoSeguro(
                            anterior?.observaciones || ""
                        )}</textarea>

                </div>

                <h3 class="con-subtitulo">

                    <i class="fa-solid fa-user-check"></i>

                    Confirmación de entrega de turno

                </h3>

                <div class="con-dos-columnas">

                    <div class="con-campo">

                        <label>PIN del empleado saliente</label>

                        <input type="password"
                            id="pinConteoSaliente"
                            maxlength="4"
                            inputmode="numeric"
                            autocomplete="off"
                            placeholder="••••">

                    </div>

                    <div class="con-campo">

                        <label>PIN del empleado entrante</label>

                        <input type="password"
                            id="pinConteoEntrante"
                            maxlength="4"
                            inputmode="numeric"
                            autocomplete="off"
                            placeholder="••••">

                    </div>

                </div>

                <div class="con-aviso">

                    <strong>Modo demostración</strong>

                    <br>

                    La confirmación mediante PIN
                    es una simulación académica.

                </div>

                <div id="errorConteo"
                    class="con-error">
                </div>

            </div>

            <div class="con-modal-footer">

                <button type="button"
                    class="con-boton-secundario"
                    onclick="cerrarModalConteo()">

                    Cancelar

                </button>

                <button type="button"
                    class="con-boton-secundario"
                    onclick="guardarConteoPendiente(${id})">

                    <i class="fa-solid fa-floppy-disk"></i>

                    Guardar pendiente

                </button>

                <button type="submit"
                    class="con-boton">

                    <i class="fa-solid fa-check"></i>

                    Confirmar conteo

                </button>

            </div>

        </form>

        `
    );

    calcularDiferenciasConteo();

}


// ====================================
// CÁLCULO DE DIFERENCIAS
// ====================================

function calcularDiferenciasConteo() {

    let conciliados = 0;
    let diferentes = 0;
    let faltantes = 0;

    insumosConteoActual.forEach((insumo, pos) => {

        const campo =
            document.getElementById("cantidadConteo" + pos);

        const diferenciaCelda =
            document.getElementById("diferenciaConteo" + pos);

        const valorCelda =
            document.getElementById("valorConteo" + pos);

        const cantidad = Number(campo.value);

        if (
            campo.value === "" ||
            !Number.isFinite(cantidad) ||
            cantidad < 0
        ) {

            diferenciaCelda.textContent = "—";
            diferenciaCelda.className = "";

            valorCelda.textContent = "—";
            valorCelda.className = "";

            return;

        }

        const diferencia = Number(
            (cantidad - insumo.esperado).toFixed(3)
        );

        const valor = Math.max(0, -diferencia) *
            insumo.costo;

        diferenciaCelda.textContent =
            formatoDiferenciaConteo(diferencia);

        diferenciaCelda.className =
            claseDiferenciaConteo(diferencia);

        valorCelda.textContent = moneda(valor);

        valorCelda.className = valor > 0
            ? "con-negativo"
            : "con-correcto";

        if (diferencia === 0) {
            conciliados++;
        } else {
            diferentes++;
        }

        faltantes += valor;

    });

    document.getElementById("conteoConciliados")
        .textContent = conciliados;

    document.getElementById("conteoDiferentes")
        .textContent = diferentes;

    document.getElementById("conteoFaltantes")
        .textContent = moneda(faltantes);

}


// ====================================
// RESTABLECER CANTIDADES
// ====================================

function restablecerCantidadesConteo() {

    insumosConteoActual.forEach((i, pos) => {

        document.getElementById(
            "cantidadConteo" + pos
        ).value = i.esperado;

    });

    calcularDiferenciasConteo();

}


// ====================================
// MENSAJES DE VALIDACIÓN
// ====================================

function errorFormularioConteo(mensaje) {

    const error =
        document.getElementById("errorConteo");

    error.textContent = mensaje;

    error.classList.add("visible");

    error.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });

}


// ====================================
// OBTENER DATOS DEL FORMULARIO
// ====================================

function obtenerDatosConteo(confirmar) {

    const fecha =
        document.getElementById("conteoFecha").value;

    const turno =
        document.getElementById("conteoTurno").value;

    const salienteId = Number(
        document.getElementById("conteoSaliente").value
    );

    const entranteId = Number(
        document.getElementById("conteoEntrante").value
    );

    const observaciones =
        document.getElementById("conteoObservaciones")
            .value.trim();

    const saliente = obtenerEmpleadosConteo().find(
        e => e.id === salienteId
    );

    const entrante = obtenerEmpleadosConteo().find(
        e => e.id === entranteId
    );

    if (
        !fecha ||
        fecha > fechaConteoActual() ||
        !obtenerTurnosConteo().includes(turno) ||
        !saliente ||
        !entrante
    ) {

        errorFormularioConteo(
            "Completa la fecha, el turno y los empleados."
        );

        return null;

    }

    if (salienteId === entranteId) {

        errorFormularioConteo(
            "Los empleados saliente y entrante deben ser diferentes."
        );

        return null;

    }

    const detalles = [];

    for (let pos = 0; pos < insumosConteoActual.length; pos++) {

        const insumo = insumosConteoActual[pos];

        const campo =
            document.getElementById("cantidadConteo" + pos);

        const contado = campo.value === ""
            ? null
            : Number(campo.value);

        if (
            contado !== null &&
            (!Number.isFinite(contado) || contado < 0)
        ) {

            errorFormularioConteo(
                "Las cantidades deben ser números mayores o iguales a cero."
            );

            return null;

        }

        if (confirmar && contado === null) {

            errorFormularioConteo(
                "Debes ingresar el conteo de todos los insumos."
            );

            return null;

        }

        const diferencia = contado === null
            ? null
            : Number(
                (contado - insumo.esperado).toFixed(3)
            );

        detalles.push({

            ...insumo,

            contado,

            diferencia,

            valorFaltante: diferencia === null
                ? 0
                : Math.max(0, -diferencia) * insumo.costo

        });

    }

    const diferentes = detalles.filter(
        d => d.diferencia !== null &&
            d.diferencia !== 0
    ).length;

    if (confirmar) {

        const pinSaliente =
            document.getElementById("pinConteoSaliente").value;

        const pinEntrante =
            document.getElementById("pinConteoEntrante").value;

        if (
            pinSaliente !== saliente.pin ||
            pinEntrante !== entrante.pin
        ) {

            errorFormularioConteo(
                "Los PIN de demostración no son correctos."
            );

            return null;

        }

        if (diferentes > 0 && !observaciones) {

            errorFormularioConteo(
                "Agrega una observación sobre las diferencias encontradas."
            );

            return null;

        }

    }

    return {

        fecha,
        turno,
        salienteId,
        entranteId,
        saliente: saliente.nombre,
        entrante: entrante.nombre,
        observaciones,
        detalles,
        diferentes,

        valorFaltantes: Number(
            detalles.reduce(
                (total, d) => total + d.valorFaltante,
                0
            ).toFixed(2)
        ),

        estado: !confirmar
            ? "Pendiente"
            : diferentes > 0
                ? "Con diferencias"
                : "Conciliado",

        confirmado: confirmar,

        fechaConfirmacion: confirmar
            ? new Date().toISOString()
            : null

    };

}


// ====================================
// GUARDAR REGISTRO
// ====================================

function almacenarRegistroConteo(datos, id) {

    const respaldo = JSON.stringify(conteos);

    if (id === null) {

        const nuevoId = Math.max(
            0,
            ...conteos.map(c => c.id)
        ) + 1;

        conteos.push({

            id: nuevoId,

            ...datos,

            fechaRegistro: new Date().toISOString()

        });

    } else {

        const indice = conteos.findIndex(
            c => c.id === id &&
                c.estado === "Pendiente"
        );

        if (indice === -1) return;

        conteos[indice] = {

            ...conteos[indice],

            ...datos

        };

    }

    try {

        guardarConteos();

    } catch (error) {

        conteos = JSON.parse(respaldo);

        errorFormularioConteo(
            "No se pudo guardar el registro local."
        );

        return;

    }

    cerrarModalConteo();

    actualizarModuloConteos();

    mensajeInventario(
        datos.confirmado
            ? "Conteo confirmado correctamente."
            : "Conteo pendiente guardado correctamente."
    );

}


// ====================================
// CONFIRMAR CONTEO
// ====================================

function guardarNuevoConteo(event, id = null) {

    event.preventDefault();

    const datos = obtenerDatosConteo(true);

    if (!datos) return;

    almacenarRegistroConteo(datos, id);

}


// ====================================
// GUARDAR PENDIENTE
// ====================================

function guardarConteoPendiente(id = null) {

    const datos = obtenerDatosConteo(false);

    if (!datos) return;

    almacenarRegistroConteo(datos, id);

}


// ====================================
// DETALLE DEL CONTEO
// ====================================

function campoDetalleConteo(titulo, valor) {

    return `

        <div class="con-detalle-campo">

            <small>${textoSeguro(titulo)}</small>

            <strong>${textoSeguro(String(valor))}</strong>

        </div>

    `;

}

function verDetalleConteo(id) {

    const conteo = conteos.find(c => c.id === id);

    if (!conteo) return;

    abrirModalConteo(
        "Detalle " + codigoConteo(id),
        `

        <div class="con-modal-body">

            <div class="con-detalle">

                ${campoDetalleConteo("Código", codigoConteo(id))}

                ${campoDetalleConteo("Fecha", conteo.fecha)}

                ${campoDetalleConteo("Turno", conteo.turno)}

                ${campoDetalleConteo("Estado", conteo.estado)}

                ${campoDetalleConteo("Empleado saliente", conteo.saliente)}

                ${campoDetalleConteo("Empleado entrante", conteo.entrante)}

            </div>

            <h3 class="con-subtitulo">
                Resultado del conteo físico
            </h3>

            <div class="tabla-contenedor">

                <table class="con-tabla">

                    <thead>

                        <tr>
                            <th>Insumo</th>
                            <th>Esperado</th>
                            <th>Contado</th>
                            <th>Diferencia</th>
                            <th>Faltante</th>
                        </tr>

                    </thead>

                    <tbody>

                        ${conteo.detalles.map(d => `

                            <tr>

                                <td>

                                    ${textoSeguro(d.nombre)}

                                    <span class="con-unidad">
                                        ${textoSeguro(d.unidad)}
                                    </span>

                                </td>

                                <td>${d.esperado}</td>

                                <td>${d.contado ?? "—"}</td>

                                <td class="${d.diferencia === null
                                    ? ""
                                    : claseDiferenciaConteo(d.diferencia)}">

                                    ${d.diferencia === null
                                        ? "—"
                                        : formatoDiferenciaConteo(d.diferencia)}

                                </td>

                                <td>

                                    ${d.contado === null
                                        ? "—"
                                        : moneda(d.valorFaltante)}

                                </td>

                            </tr>

                        `).join("")}

                    </tbody>

                </table>

            </div>

            <div class="con-resumen">

                <div>

                    <p>Insumos registrados</p>

                    <h3>${conteo.detalles.length}</h3>

                </div>

                <div>

                    <p>Insumos con diferencias</p>

                    <h3>${conteo.diferentes}</h3>

                </div>

                <div>

                    <p>Valor de faltantes</p>

                    <h3>${moneda(conteo.valorFaltantes)}</h3>

                </div>

            </div>

            <h3 class="con-subtitulo">
                Observaciones
            </h3>

            <p>
                ${textoSeguro(
                    conteo.observaciones || "Sin observaciones."
                )}
            </p>

            <h3 class="con-subtitulo">
                Confirmación de entrega
            </h3>

            <div class="con-aviso">

                <i class="fa-solid ${conteo.confirmado
                    ? "fa-circle-check"
                    : "fa-clock"}"></i>

                ${conteo.confirmado
                    ? "Entrega y recepción confirmadas mediante PIN de demostración."
                    : "Pendiente de confirmación por los empleados."}

            </div>

        </div>

        <div class="con-modal-footer">

            <button class="con-boton"
                onclick="cerrarModalConteo()">

                Cerrar

            </button>

        </div>

        `
    );

}
