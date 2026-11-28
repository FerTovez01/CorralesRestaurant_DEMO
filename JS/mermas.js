
// ==========================================
// GESTIÓN DE MERMAS - CORRALES RESTAURANT
// ==========================================

const MOTIVOS_MERMA = [
    "Vencimiento",
    "Deterioro",
    "Error de preparación",
    "Derrame",
    "Contaminación",
    "Daño de almacenamiento",
    "Otros"
];

const TURNOS_MERMA = [
    "Matutino",
    "Vespertino",
    "Nocturno"
];

let mermas = JSON.parse(
    localStorage.getItem("corrales_mermas") || "[]"
);

// ==========================================
// FUNCIONES GENERALES
// ==========================================

function guardarMermas() {

    localStorage.setItem(
        "corrales_mermas",
        JSON.stringify(mermas)
    );

}

function codigoMerma(id) {

    return "MER-" + String(id).padStart(4, "0");

}

function fechaMermaActual() {

    const fecha = new Date();

    return [
        fecha.getFullYear(),
        String(fecha.getMonth() + 1).padStart(2, "0"),
        String(fecha.getDate()).padStart(2, "0")
    ].join("-");

}

// ==========================================
// INTERFAZ PRINCIPAL
// ==========================================

function renderizarMermas() {

    const contenedor = document.getElementById(
        "moduloDinamico"
    );

    contenedor.innerHTML = `

        <div class="mer-encabezado">

            <div>

                <h1>Gestión de mermas</h1>

                <p>
                    Control de pérdidas y desperdicios
                    de insumos del restaurante.
                </p>

            </div>

            <button class="inv-boton"
                    onclick="abrirFormularioMerma()">

                <i class="fa-solid fa-plus"></i>
                Nueva merma

            </button>

        </div>

        <div class="mer-indicadores"
             id="indicadoresMermas">
        </div>

        <article class="mer-panel">

            <h3>Historial de mermas</h3>

            <div class="mer-filtros">

                <div class="inv-buscador">

                    <i class="fa-solid fa-magnifying-glass"></i>

                    <input type="text"
                           id="buscarMerma"
                           placeholder="Buscar insumo o responsable..."
                           oninput="renderizarTablaMermas()">

                </div>

                <select id="filtroMotivoMerma"
                        onchange="renderizarTablaMermas()">

                    <option value="">Todos los motivos</option>

                    ${MOTIVOS_MERMA.map(m => `

                        <option value="${m}">${m}</option>

                    `).join("")}

                </select>

                <select id="filtroTurnoMerma"
                        onchange="renderizarTablaMermas()">

                    <option value="">Todos los turnos</option>

                    ${TURNOS_MERMA.map(t => `

                        <option value="${t}">${t}</option>

                    `).join("")}

                </select>

                <select id="filtroInsumoMerma"
                        onchange="renderizarTablaMermas()">

                    <option value="">Todos los insumos</option>

                    ${insumos.map(i => `

                        <option value="${i.id}">

                            ${textoSeguro(i.nombre)}

                        </option>

                    `).join("")}

                </select>

                <input type="date"
                       id="filtroFechaMerma"
                       onchange="renderizarTablaMermas()">

            </div>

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
                            <th>Pérdida</th>
                            <th>Acciones</th>

                        </tr>

                    </thead>

                    <tbody id="tablaMermas"></tbody>

                </table>

            </div>

        </article>

        <div class="mer-distribucion">

            <article class="mer-panel">

                <h3>Pérdidas por motivo — Mes actual</h3>

                <div id="mermasPorMotivo"></div>

            </article>

            <article class="mer-panel">

                <h3>Pérdidas por turno — Mes actual</h3>

                <div id="mermasPorTurno"></div>

            </article>

        </div>

        <dialog id="modalMerma"
                class="mer-modal">
        </dialog>

    `;

    actualizarModuloMermas();

}

function actualizarModuloMermas() {

    actualizarIndicadoresMermas();

    renderizarTablaMermas();

    renderizarDistribucionMermas();

}

// ==========================================
// INDICADORES
// ==========================================

function actualizarIndicadoresMermas() {

    const hoy = fechaMermaActual();

    const mes = hoy.slice(0, 7);

    const mermasHoy = mermas.filter(
        m => m.fecha === hoy
    );

    const mermasMes = mermas.filter(
        m => m.fecha.startsWith(mes)
    );

    const perdidaHoy = mermasHoy.reduce(
        (total, m) => total + m.total,
        0
    );

    const afectados = new Set(
        mermasHoy.map(m => m.insumoId)
    ).size;

    const indicadores = [

        {
            titulo: "Mermas del día",
            valor: mermasHoy.length,
            icono: "fa-clipboard-list"
        },

        {
            titulo: "Costo de pérdidas hoy",
            valor: moneda(perdidaHoy),
            icono: "fa-wallet"
        },

        {
            titulo: "Insumos afectados hoy",
            valor: afectados,
            icono: "fa-box-open"
        },

        {
            titulo: "Mermas del mes",
            valor: mermasMes.length,
            icono: "fa-chart-column"
        }

    ];

    document.getElementById(
        "indicadoresMermas"
    ).innerHTML = indicadores.map(i => `

        <article class="mer-tarjeta">

            <i class="fa-solid ${i.icono}"></i>

            <p>${i.titulo}</p>

            <h2>${i.valor}</h2>

        </article>

    `).join("");

}

// ==========================================
// TABLA Y FILTROS
// ==========================================

function renderizarTablaMermas() {

    const buscar = document.getElementById(
        "buscarMerma"
    ).value.toLowerCase().trim();

    const motivo = document.getElementById(
        "filtroMotivoMerma"
    ).value;

    const turno = document.getElementById(
        "filtroTurnoMerma"
    ).value;

    const insumo = document.getElementById(
        "filtroInsumoMerma"
    ).value;

    const fecha = document.getElementById(
        "filtroFechaMerma"
    ).value;

    const lista = mermas.filter(m => {

        const texto = [

            codigoMerma(m.id),
            m.insumo,
            m.responsable,
            m.motivo

        ].join(" ").toLowerCase();

        return texto.includes(buscar) &&

            (!motivo || m.motivo === motivo) &&

            (!turno || m.turno === turno) &&

            (!insumo || m.insumoId === Number(insumo)) &&

            (!fecha || m.fecha === fecha);

    }).sort((a, b) =>

        b.fecha.localeCompare(a.fecha) || b.id - a.id

    );

    document.getElementById(
        "tablaMermas"
    ).innerHTML = lista.map(m => `

        <tr>

            <td class="mer-codigo">

                ${codigoMerma(m.id)}

            </td>

            <td>${m.fecha.split("-").reverse().join("/")}</td>

            <td>

                <strong>${textoSeguro(m.insumo)}</strong>

            </td>

            <td>

                ${m.cantidad} ${textoSeguro(m.unidad)}

            </td>

            <td>

                <span class="mer-motivo">

                    ${textoSeguro(m.motivo)}

                </span>

            </td>

            <td>${textoSeguro(m.turno)}</td>

            <td>${textoSeguro(m.responsable)}</td>

            <td class="mer-perdida">

                ${moneda(m.total)}

            </td>

            <td>

                <button class="inv-accion"
                        title="Ver detalle"
                        onclick="verDetalleMerma(${m.id})">

                    <i class="fa-solid fa-eye"></i>

                </button>

            </td>

        </tr>

    `).join("") || `

        <tr>

            <td colspan="9" class="inv-vacio">

                No se encontraron mermas registradas.

            </td>

        </tr>

    `;

}

// ==========================================
// VENTANA MODAL
// ==========================================

function abrirModalMerma(titulo, contenido) {

    const modal = document.getElementById("modalMerma");

    modal.innerHTML = `

        <div class="inv-modal-header">

            <h3>${titulo}</h3>

            <button type="button"
                    class="inv-cerrar"
                    onclick="cerrarModalMerma()">

                <i class="fa-solid fa-xmark"></i>

            </button>

        </div>

        ${contenido}

    `;

    if (!modal.open) {

        modal.showModal();

    }

}

function cerrarModalMerma() {

    document.getElementById("modalMerma").close();

}

// ==========================================
// FORMULARIO DE REGISTRO
// ==========================================

function abrirFormularioMerma() {

    const disponibles = insumos.filter(
        i => i.activo && i.existencia > 0
    );

    if (!disponibles.length) {

        mensajeInventario(
            "No hay insumos con existencias disponibles."
        );

        return;

    }

    abrirModalMerma("Registrar nueva merma", `

        <form onsubmit="guardarNuevaMerma(event)">

            <div class="inv-campo">

                <label>Insumo *</label>

                <select id="mermaInsumo"
                        required
                        onchange="actualizarCalculoMerma()">

                    <option value="">

                        Seleccione un insumo

                    </option>

                    ${disponibles.map(i => `

                        <option value="${i.id}">

                            ${textoSeguro(i.nombre)}

                        </option>

                    `).join("")}

                </select>

            </div>

            <div class="mer-info">

                <div class="mer-info-fila">

                    <span>Existencia actual</span>

                    <strong id="mermaExistencia">—</strong>

                </div>

                <div class="mer-info-fila">

                    <span>Costo promedio unitario</span>

                    <strong id="mermaCosto">L 0.00</strong>

                </div>

            </div>

            <div class="inv-dos-columnas">

                <div class="inv-campo">

                    <label>Cantidad *</label>

                    <input type="number"
                           id="mermaCantidad"
                           min="0.001"
                           step="0.001"
                           required
                           placeholder="0.00"
                           oninput="actualizarCalculoMerma()">

                </div>

                <div class="inv-campo">

                    <label>Unidad de medida</label>

                    <input type="text"
                           id="mermaUnidad"
                           readonly>

                </div>

                <div class="inv-campo">

                    <label>Fecha *</label>

                    <input type="date"
                           id="mermaFecha"
                           value="${fechaMermaActual()}"
                           max="${fechaMermaActual()}"
                           required>

                </div>

                <div class="inv-campo">

                    <label>Turno *</label>

                    <select id="mermaTurno" required>

                        <option value="">

                            Seleccione un turno

                        </option>

                        ${TURNOS_MERMA.map(t => `

                            <option value="${t}">${t}</option>

                        `).join("")}

                    </select>

                </div>

                <div class="inv-campo">

                    <label>Motivo *</label>

                    <select id="mermaMotivo" required>

                        <option value="">

                            Seleccione un motivo

                        </option>

                        ${MOTIVOS_MERMA.map(m => `

                            <option value="${m}">${m}</option>

                        `).join("")}

                    </select>

                </div>

                <div class="inv-campo">

                    <label>Responsable *</label>

                    <input type="text"
                           id="mermaResponsable"
                           required
                           maxlength="100"
                           placeholder="Nombre del responsable">

                </div>

            </div>

            <div class="inv-campo">

                <label>Observaciones</label>

                <textarea id="mermaObservaciones"
                          maxlength="500"
                          placeholder="Describa el motivo de la pérdida...">
                </textarea>

            </div>

            <div class="mer-resumen">

                <p>Costo estimado de la pérdida</p>

                <h2 id="mermaTotal">L 0.00</h2>

                <div class="mer-info-fila">

                    <span>Existencia resultante</span>

                    <strong id="mermaResultado">—</strong>

                </div>

            </div>

            <div id="errorMerma"
                 class="mer-error">
            </div>

            <div class="inv-modal-footer">

                <button type="button"
                        class="inv-boton-secundario"
                        onclick="cerrarModalMerma()">

                    Cancelar

                </button>

                <button type="submit"
                        class="inv-boton"
                        id="btnGuardarMerma">

                    <i class="fa-solid fa-floppy-disk"></i>

                    Guardar merma

                </button>

            </div>

        </form>

    `);

}

// ==========================================
// CÁLCULO AUTOMÁTICO
// ==========================================

function actualizarCalculoMerma() {

    const id = Number(

        document.getElementById("mermaInsumo").value

    );

    const cantidad = Number(

        document.getElementById("mermaCantidad").value

    );

    const insumo = insumos.find(i => i.id === id);

    const error = document.getElementById("errorMerma");

    const boton = document.getElementById("btnGuardarMerma");

    error.classList.remove("visible");

    boton.disabled = false;

    if (!insumo) {

        document.getElementById(
            "mermaExistencia"
        ).textContent = "—";

        document.getElementById(
            "mermaCosto"
        ).textContent = moneda(0);

        document.getElementById(
            "mermaUnidad"
        ).value = "";

        document.getElementById(
            "mermaTotal"
        ).textContent = moneda(0);

        document.getElementById(
            "mermaResultado"
        ).textContent = "—";

        return;

    }

    const total = cantidad * insumo.costo;

    const restante = Number(
        (insumo.existencia - cantidad).toFixed(3)
    );

    document.getElementById(
        "mermaExistencia"
    ).textContent = insumo.existencia + " " + insumo.unidad;

    document.getElementById(
        "mermaCosto"
    ).textContent = moneda(insumo.costo);

    document.getElementById(
        "mermaUnidad"
    ).value = insumo.unidad;

    document.getElementById(
        "mermaTotal"
    ).textContent = moneda(Math.max(0, total));

    document.getElementById(
        "mermaResultado"
    ).textContent = restante + " " + insumo.unidad;

    if (cantidad > insumo.existencia || cantidad < 0) {

        error.textContent =
            "La cantidad debe ser válida y no superar las existencias.";

        error.classList.add("visible");

        boton.disabled = true;

    }

}

// ==========================================
// REGISTRAR MERMA E INVENTARIO
// ==========================================

function guardarNuevaMerma(event) {

    event.preventDefault();

    const idInsumo = Number(

        document.getElementById("mermaInsumo").value

    );

    const cantidad = Number(

        document.getElementById("mermaCantidad").value

    );

    const fecha = document.getElementById(
        "mermaFecha"
    ).value;

    const turno = document.getElementById(
        "mermaTurno"
    ).value;

    const motivo = document.getElementById(
        "mermaMotivo"
    ).value;

    const responsable = document.getElementById(
        "mermaResponsable"
    ).value.trim();

    const observaciones = document.getElementById(
        "mermaObservaciones"
    ).value.trim();

    const insumo = insumos.find(
        i => i.id === idInsumo && i.activo
    );

    const error = document.getElementById("errorMerma");

    function mostrarError(mensaje) {

        error.textContent = mensaje;

        error.classList.add("visible");

    }

    if (
        !insumo ||
        !fecha ||
        !TURNOS_MERMA.includes(turno) ||
        !MOTIVOS_MERMA.includes(motivo) ||
        !responsable ||
        !Number.isFinite(cantidad) ||
        cantidad <= 0
    ) {

        mostrarError(
            "Complete correctamente los campos obligatorios."
        );

        return;

    }

    if (fecha > fechaMermaActual()) {

        mostrarError(
            "No puede registrar una fecha futura."
        );

        return;

    }

    if (cantidad > insumo.existencia) {

        mostrarError(
            "No hay suficientes existencias."
        );

        return;

    }

    if (motivo === "Otros" && !observaciones) {

        mostrarError(
            "Especifique el motivo en las observaciones."
        );

        return;

    }

    const boton = document.getElementById("btnGuardarMerma");

    boton.disabled = true;

    // Respaldar datos antes de modificarlos

    const respaldoInsumos = JSON.stringify(insumos);

    const respaldoMovimientos = JSON.stringify(movimientos);

    const respaldoMermas = JSON.stringify(mermas);

    try {

        const id = Math.max(
            0,
            ...mermas.map(m => m.id)
        ) + 1;

        const anterior = Number(insumo.existencia);

        const actual = Number(
            (anterior - cantidad).toFixed(3)
        );

        const costoUnitario = Number(insumo.costo);

        const total = Number(
            (cantidad * costoUnitario).toFixed(2)
        );

        const registro = {

            id,

            fecha,

            insumoId: insumo.id,

            insumo: insumo.nombre,

            unidad: insumo.unidad,

            cantidad,

            motivo,

            turno,

            responsable,

            observaciones,

            costoUnitario,

            total,

            existenciaAnterior: anterior,

            existenciaActual: actual,

            fechaRegistro: new Date().toISOString()

        };

        // Descontar existencia

        insumo.existencia = actual;

        // Registrar la merma

        mermas.push(registro);

        // Registrar movimiento de inventario

        movimientos.push({

            insumoId: insumo.id,

            nombre: insumo.nombre,

            fecha: new Date().toISOString(),

            tipo: "Salida por merma",

            cantidad,

            anterior,

            actual,

            motivo: codigoMerma(id) + " - " + motivo,

            responsable,

            mermaId: id

        });

        guardarInventario();

        guardarMermas();

    } catch (e) {

        // Restaurar datos en caso de error

        insumos = JSON.parse(respaldoInsumos);

        movimientos = JSON.parse(respaldoMovimientos);

        mermas = JSON.parse(respaldoMermas);

        try {

            guardarInventario();

            guardarMermas();

        } catch (errorRestauracion) {

            console.error(errorRestauracion);

        }

        boton.disabled = false;

        mostrarError(
            "No se pudo guardar la merma. Revise el almacenamiento."
        );

        console.error(e);

        return;

    }

    cerrarModalMerma();

    actualizarModuloMermas();

    actualizarAlertasInventario();

    mensajeInventario(
        "Merma registrada correctamente."
    );

}

// ==========================================
// DETALLE DE MERMA
// ==========================================

function campoDetalleMerma(titulo, valor) {

    return `

        <div>

            <small>${textoSeguro(titulo)}</small>

            <strong>

                ${textoSeguro(String(valor ?? "No registrado"))}

            </strong>

        </div>

    `;

}

function verDetalleMerma(id) {

    const merma = mermas.find(
        m => m.id === Number(id)
    );

    if (!merma) return;

    abrirModalMerma("Detalle de merma", `

        <div class="mer-encabezado">

            <h1>${codigoMerma(merma.id)}</h1>

            <span class="mer-motivo">

                ${textoSeguro(merma.motivo)}

            </span>

        </div>

        <div class="mer-detalle">

            ${campoDetalleMerma("Insumo", merma.insumo)}

            ${campoDetalleMerma(
                "Fecha",
                merma.fecha.split("-").reverse().join("/")
            )}

            ${campoDetalleMerma(
                "Cantidad",
                merma.cantidad + " " + merma.unidad
            )}

            ${campoDetalleMerma("Turno", merma.turno)}

            ${campoDetalleMerma(
                "Responsable",
                merma.responsable
            )}

            ${campoDetalleMerma(
                "Costo unitario",
                moneda(merma.costoUnitario)
            )}

            ${campoDetalleMerma(
                "Existencia anterior",
                merma.existenciaAnterior + " " + merma.unidad
            )}

            ${campoDetalleMerma(
                "Existencia resultante",
                merma.existenciaActual + " " + merma.unidad
            )}

        </div>

        <div class="mer-info">

            <strong>Observaciones</strong>

            <p style="margin-top:10px; overflow-wrap:anywhere">

                ${textoSeguro(
                    merma.observaciones || "Sin observaciones."
                )}

            </p>

        </div>

        <div class="mer-resumen">

            <p>Costo total de la pérdida</p>

            <h2>${moneda(merma.total)}</h2>

        </div>

        <div class="inv-modal-footer">

            <button class="inv-boton"
                    onclick="cerrarModalMerma()">

                Cerrar detalle

            </button>

        </div>

    `);

}

// ==========================================
// DISTRIBUCIÓN DE PÉRDIDAS
// ==========================================

function renderizarDistribucionMermas() {

    const mes = fechaMermaActual().slice(0, 7);

    const lista = mermas.filter(
        m => m.fecha.startsWith(mes)
    );

    const total = lista.reduce(
        (suma, m) => suma + m.total,
        0
    );

    document.getElementById(
        "mermasPorMotivo"
    ).innerHTML = MOTIVOS_MERMA.map(motivo => {

        const valor = lista.filter(
            m => m.motivo === motivo
        ).reduce(
            (suma, m) => suma + m.total,
            0
        );

        return barraDistribucionMerma(
            motivo,
            valor,
            total
        );

    }).join("");

    document.getElementById(
        "mermasPorTurno"
    ).innerHTML = TURNOS_MERMA.map(turno => {

        const valor = lista.filter(
            m => m.turno === turno
        ).reduce(
            (suma, m) => suma + m.total,
            0
        );

        return barraDistribucionMerma(
            turno,
            valor,
            total
        );

    }).join("");

}

function barraDistribucionMerma(nombre, valor, total) {

    const porcentaje = total > 0

        ? valor / total * 100

        : 0;

    return `

        <div class="mer-barra-fila">

            <div class="mer-barra-info">

                <span>${textoSeguro(nombre)}</span>

                <strong>

                    ${moneda(valor)}

                    (${porcentaje.toFixed(1)}%)

                </strong>

            </div>

            <div class="mer-barra">

                <div class="mer-barra-valor"
                     style="width:${porcentaje}%">
                </div>

            </div>

        </div>

    `;

}
