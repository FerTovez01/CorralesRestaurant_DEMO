
// =====================================
// GESTIÓN DE RECETAS Y COSTOS
// =====================================

let recetas = JSON.parse(
    localStorage.getItem("corrales_recetas")
) || [];

const categoriasReceta = [
    "Desayunos",
    "Platos fuertes",
    "Comida rápida",
    "Entradas",
    "Bebidas",
    "Postres",
    "Otros"
];

let contadorIngredientesReceta = 0;

function guardarRecetas() {

    localStorage.setItem(
        "corrales_recetas",
        JSON.stringify(recetas)
    );

}

function codigoReceta(id) {

    return "REC-" + String(id).padStart(3, "0");

}

function seguroReceta(valor) {

    return textoSeguro(String(valor ?? ""));

}

function calcularCostoReceta(receta) {

    let costoIngredientes = 0;

    receta.ingredientes.forEach(ingrediente => {

        const insumo = insumos.find(
            i => i.id === ingrediente.insumoId
        );

        const costoUnitario = insumo
            ? Number(insumo.costo)
            : Number(ingrediente.costoRegistrado);

        costoIngredientes +=
            ingrediente.cantidad * costoUnitario;

    });

    const costoTotal =
        costoIngredientes + Number(receta.adicionales || 0);

    const ganancia =
        Number(receta.precio) - costoTotal;

    const margen = receta.precio > 0
        ? (ganancia / receta.precio) * 100
        : 0;

    return {
        costoIngredientes,
        costoTotal,
        ganancia,
        margen
    };

}

function alertaReceta(titulo, mensaje, tipo = "success") {

    return Swal.fire({

        icon: tipo,
        title: titulo,
        text: mensaje,
        confirmButtonText: "Entendido",
        confirmButtonColor: "#761B13",
        footer: "CORRALES RESTAURANT"

    });

}

// =====================================
// INTERFAZ PRINCIPAL
// =====================================

function renderizarRecetas() {

    const contenedor = document.getElementById(
        "moduloDinamico"
    );

    contenedor.innerHTML = `

        <div class="rec-encabezado">

            <div>

                <h1>Gestión de recetas y costos</h1>

                <p>
                    Control de ingredientes, costos
                    y rentabilidad del menú.
                </p>

            </div>

            <button class="inv-boton"
                    onclick="abrirFormularioReceta()">

                <i class="fa-solid fa-plus"></i>
                Nueva receta

            </button>

        </div>

        <div class="rec-indicadores"
             id="indicadoresRecetas">
        </div>

        <article class="rec-panel">

            <h3>Recetas del menú</h3>

            <div class="rec-filtros">

                <div class="inv-buscador">

                    <i class="fa-solid fa-magnifying-glass"></i>

                    <input type="text"
                           id="buscarReceta"
                           placeholder="Buscar receta..."
                           oninput="renderizarTablaRecetas()">

                </div>

                <select id="filtroCategoriaReceta"
                        onchange="renderizarTablaRecetas()">

                    <option value="">
                        Todas las categorías
                    </option>

                    ${categoriasReceta.map(c => `

                        <option value="${c}">${c}</option>

                    `).join("")}

                </select>

                <select id="filtroEstadoReceta"
                        onchange="renderizarTablaRecetas()">

                    <option value="">Todos los estados</option>
                    <option value="activo">Activas</option>
                    <option value="inactivo">Inactivas</option>

                </select>

            </div>

            <div class="tabla-contenedor">

                <table>

                    <thead>

                        <tr>

                            <th>Código</th>
                            <th>Plato</th>
                            <th>Versión</th>
                            <th>Costo total</th>
                            <th>Precio de venta</th>
                            <th>Ganancia</th>
                            <th>Margen</th>
                            <th>Estado</th>
                            <th>Acciones</th>

                        </tr>

                    </thead>

                    <tbody id="tablaRecetas"></tbody>

                </table>

            </div>

        </article>

        <dialog class="rec-modal"
                id="modalReceta">
        </dialog>

    `;

    actualizarIndicadoresRecetas();

    renderizarTablaRecetas();

}

// =====================================
// INDICADORES
// =====================================

function actualizarIndicadoresRecetas() {

    const activas = recetas.filter(r => r.activo);

    const margenPromedio = activas.length

        ? activas.reduce(
            (total, r) =>
                total + calcularCostoReceta(r).margen,
            0
        ) / activas.length

        : 0;

    const versiones = recetas.reduce(
        (total, r) => total + r.historial.length + 1,
        0
    );

    const indicadores = [

        {
            titulo: "Recetas registradas",
            valor: recetas.length,
            icono: "fa-book-open"
        },

        {
            titulo: "Recetas activas",
            valor: activas.length,
            icono: "fa-circle-check"
        },

        {
            titulo: "Margen promedio",
            valor: margenPromedio.toFixed(2) + "%",
            icono: "fa-chart-line"
        },

        {
            titulo: "Versiones registradas",
            valor: versiones,
            icono: "fa-clock-rotate-left"
        }

    ];

    document.getElementById(
        "indicadoresRecetas"
    ).innerHTML = indicadores.map(i => `

        <article class="rec-tarjeta">

            <i class="fa-solid ${i.icono}"></i>

            <p>${i.titulo}</p>

            <h2>${i.valor}</h2>

        </article>

    `).join("");

}

// =====================================
// TABLA DE RECETAS
// =====================================

function renderizarTablaRecetas() {

    const buscar = document.getElementById(
        "buscarReceta"
    ).value.toLowerCase().trim();

    const categoria = document.getElementById(
        "filtroCategoriaReceta"
    ).value;

    const estado = document.getElementById(
        "filtroEstadoReceta"
    ).value;

    const filtradas = recetas.filter(r => {

        const texto = [
            codigoReceta(r.id),
            r.nombre,
            r.categoria
        ].join(" ").toLowerCase();

        return texto.includes(buscar) &&

            (!categoria || r.categoria === categoria) &&

            (!estado ||
                (estado === "activo" && r.activo) ||
                (estado === "inactivo" && !r.activo));

    });

    document.getElementById(
        "tablaRecetas"
    ).innerHTML = filtradas.map(r => {

        const calculo = calcularCostoReceta(r);

        const clase = calculo.ganancia >= 0
            ? "rec-positivo"
            : "rec-negativo";

        return `

            <tr>

                <td>${codigoReceta(r.id)}</td>

                <td>

                    <div class="rec-identidad">

                        <div class="rec-avatar">

                            <i class="fa-solid fa-utensils"></i>

                        </div>

                        <div>

                            <strong>
                                ${seguroReceta(r.nombre)}
                            </strong>

                            <small>
                                ${seguroReceta(r.categoria)}
                            </small>

                        </div>

                    </div>

                </td>

                <td>V${r.version}</td>

                <td>${moneda(calculo.costoTotal)}</td>

                <td>${moneda(r.precio)}</td>

                <td class="${clase}">
                    ${moneda(calculo.ganancia)}
                </td>

                <td class="${clase}">
                    ${calculo.margen.toFixed(2)}%
                </td>

                <td>

                    <span class="rec-estado
                        ${r.activo ? "rec-activo" : "rec-inactivo"}">

                        ${r.activo ? "Activa" : "Inactiva"}

                    </span>

                </td>

                <td>

                    <div class="rec-acciones">

                        <button class="inv-accion"
                                title="Ver receta"
                                onclick="verDetalleReceta(${r.id})">

                            <i class="fa-solid fa-eye"></i>

                        </button>

                        <button class="inv-accion"
                                title="Editar receta"
                                onclick="abrirFormularioReceta(${r.id})">

                            <i class="fa-solid fa-pen-to-square"></i>

                        </button>

                        <button class="inv-accion"
                                title="Historial de versiones"
                                onclick="verVersionesReceta(${r.id})">

                            <i class="fa-solid fa-clock-rotate-left"></i>

                        </button>

                        <button class="inv-accion"
                                title="${r.activo ? "Desactivar" : "Activar"}"
                                onclick="cambiarEstadoReceta(${r.id})">

                            <i class="fa-solid
                                ${r.activo ? "fa-ban" : "fa-circle-check"}">
                            </i>

                        </button>

                    </div>

                </td>

            </tr>

        `;

    }).join("") || `

        <tr>

            <td colspan="9" class="inv-vacio">

                No se encontraron recetas.
                Registre una nueva receta para comenzar.

            </td>

        </tr>

    `;

}

// =====================================
// VENTANAS MODALES
// =====================================

function abrirModalReceta(titulo, contenido) {

    const modal = document.getElementById("modalReceta");

    modal.innerHTML = `

        <div class="inv-modal-header">

            <h3>${titulo}</h3>

            <button type="button"
                    class="inv-cerrar"
                    onclick="cerrarModalReceta()">

                <i class="fa-solid fa-xmark"></i>

            </button>

        </div>

        ${contenido}

    `;

    if (!modal.open) {

        modal.showModal();

    }

}

function cerrarModalReceta() {

    document.getElementById("modalReceta").close();

}

// =====================================
// FORMULARIO
// =====================================

function abrirFormularioReceta(id = null) {

    const receta = recetas.find(r => r.id === id);

    if (!receta && !insumos.some(i => i.activo)) {

        alertaReceta(
            "Inventario vacío",
            "Registre insumos activos antes de crear una receta.",
            "warning"
        );

        return;

    }

    contadorIngredientesReceta = 0;

    abrirModalReceta(

        receta ? "Editar receta" : "Registrar nueva receta",

        `

        <form onsubmit="guardarFormularioReceta(event, ${id})">

            <div class="inv-dos-columnas">

                <div class="inv-campo">

                    <label>Nombre del plato *</label>

                    <input type="text"
                           id="recNombre"
                           maxlength="120"
                           required>

                </div>

                <div class="inv-campo">

                    <label>Categoría *</label>

                    <select id="recCategoria" required>

                        <option value="">
                            Seleccione una categoría
                        </option>

                        ${categoriasReceta.map(c => `

                            <option value="${c}">${c}</option>

                        `).join("")}

                    </select>

                </div>

            </div>

            <div class="inv-campo">

                <label>Descripción del plato</label>

                <textarea id="recDescripcion"
                          rows="2"
                          maxlength="500"></textarea>

            </div>

            <div class="inv-campo">

                <label>Tiempo estimado de preparación (minutos)</label>

                <input type="number"
                       id="recTiempo"
                       min="1"
                       step="1"
                       value="15"
                       required>

            </div>

            <div class="rec-ingredientes-header">

                <h3>Ingredientes de la receta</h3>

                <button type="button"
                        class="inv-boton-secundario"
                        onclick="agregarIngredienteReceta()">

                    <i class="fa-solid fa-plus"></i>
                    Agregar ingrediente

                </button>

            </div>

            <div id="listaIngredientesReceta"></div>

            <div class="rec-aviso">

                <i class="fa-solid fa-circle-info"></i>

                Las cantidades deben expresarse en la unidad
                registrada en Inventario. Los costos se obtienen
                automáticamente del costo promedio de cada insumo.

            </div>

            <div class="inv-dos-columnas">

                <div class="inv-campo">

                    <label>Costos adicionales (L)</label>

                    <input type="number"
                           id="recAdicionales"
                           min="0"
                           step="0.01"
                           value="0"
                           oninput="actualizarCalculoReceta()"
                           required>

                </div>

                <div class="inv-campo">

                    <label>Precio de venta (L) *</label>

                    <input type="number"
                           id="recPrecio"
                           min="0.01"
                           step="0.01"
                           oninput="actualizarCalculoReceta()"
                           required>

                </div>

            </div>

            <div class="rec-resumen"
                 id="resumenCalculoReceta">
            </div>

            ${receta ? `

                <div class="inv-campo">

                    <label>Motivo de modificación</label>

                    <textarea id="recMotivo"
                              rows="2"
                              maxlength="300"
                              placeholder="Obligatorio si cambia la composición de la receta"></textarea>

                </div>

                <div class="rec-aviso">

                    Si modifica los ingredientes o cantidades,
                    se conservará la versión anterior.

                </div>

            ` : ""}

            <div class="rec-error"
                 id="errorReceta"
                 role="alert">
            </div>

            <div class="inv-modal-footer">

                <button type="button"
                        class="inv-boton-secundario"
                        onclick="cerrarModalReceta()">

                    Cancelar

                </button>

                <button type="submit"
                        class="inv-boton">

                    <i class="fa-solid fa-floppy-disk"></i>
                    Guardar receta

                </button>

            </div>

        </form>

        `

    );

    if (receta) {

        document.getElementById("recNombre").value =
            receta.nombre;

        document.getElementById("recCategoria").value =
            receta.categoria;

        document.getElementById("recDescripcion").value =
            receta.descripcion;

        document.getElementById("recTiempo").value =
            receta.tiempo;

        document.getElementById("recAdicionales").value =
            receta.adicionales;

        document.getElementById("recPrecio").value =
            receta.precio;

        receta.ingredientes.forEach(i => {

            agregarIngredienteReceta(
                i.insumoId,
                i.cantidad
            );

        });

    } else {

        agregarIngredienteReceta();

    }

    actualizarCalculoReceta();

}

// =====================================
// INGREDIENTES DINÁMICOS
// =====================================

function agregarIngredienteReceta(
    insumoId = null,
    cantidad = ""
) {

    contadorIngredientesReceta++;

    const fila = document.createElement("div");

    fila.className = "rec-ingrediente";

    fila.id = "ingredienteReceta-" +
        contadorIngredientesReceta;

    const disponibles = insumos.filter(
        i => i.activo || i.id === insumoId
    );

    fila.innerHTML = `

        <div>

            <label>Insumo</label>

            <select class="rec-insumo"
                    onchange="actualizarCalculoReceta()"
                    required>

                <option value="">Seleccione un insumo</option>

                ${disponibles.map(i => `

                    <option value="${i.id}">

                        ${seguroReceta(i.nombre)}
                        (${seguroReceta(i.unidad)})
                        ${i.activo ? "" : " - Inactivo"}

                    </option>

                `).join("")}

            </select>

        </div>

        <div>

            <label class="rec-unidad">Cantidad</label>

            <input type="number"
                   class="rec-cantidad"
                   min="0.001"
                   step="any"
                   oninput="actualizarCalculoReceta()"
                   required>

        </div>

        <div>

            <label>Costo unitario</label>

            <div class="rec-valor rec-costo">
                L 0.00
            </div>

        </div>

        <div>

            <label>Subtotal</label>

            <div class="rec-valor rec-subtotal">
                L 0.00
            </div>

        </div>

        <button type="button"
                class="rec-eliminar"
                title="Eliminar ingrediente"
                onclick="eliminarIngredienteReceta('${fila.id}')">

            <i class="fa-solid fa-trash"></i>

        </button>

    `;

    document.getElementById(
        "listaIngredientesReceta"
    ).appendChild(fila);

    if (insumoId !== null) {

        fila.querySelector(".rec-insumo").value =
            insumoId;

    }

    fila.querySelector(".rec-cantidad").value =
        cantidad;

    actualizarCalculoReceta();

}

function eliminarIngredienteReceta(id) {

    document.getElementById(id)?.remove();

    actualizarCalculoReceta();

}

// =====================================
// CÁLCULOS EN TIEMPO REAL
// =====================================

function actualizarCalculoReceta() {

    let costoIngredientes = 0;

    document.querySelectorAll(
        ".rec-ingrediente"
    ).forEach(fila => {

        const id = Number(
            fila.querySelector(".rec-insumo").value
        );

        const cantidad = Math.max(
            0,
            Number(
                fila.querySelector(".rec-cantidad").value
            ) || 0
        );

        const insumo = insumos.find(i => i.id === id);

        const costo = insumo
            ? Number(insumo.costo)
            : 0;

        const subtotal = cantidad * costo;

        costoIngredientes += subtotal;

        fila.querySelector(".rec-unidad").textContent =
            insumo
                ? "Cantidad (" + insumo.unidad + ")"
                : "Cantidad";

        fila.querySelector(".rec-costo").textContent =
            moneda(costo);

        fila.querySelector(".rec-subtotal").textContent =
            moneda(subtotal);

    });

    const adicionales = Math.max(
        0,
        Number(
            document.getElementById("recAdicionales").value
        ) || 0
    );

    const precio = Math.max(
        0,
        Number(
            document.getElementById("recPrecio").value
        ) || 0
    );

    const costoTotal =
        costoIngredientes + adicionales;

    const ganancia =
        precio - costoTotal;

    const margen = precio > 0
        ? ganancia / precio * 100
        : 0;

    document.getElementById(
        "resumenCalculoReceta"
    ).innerHTML = `

        <h3>Resumen de costos</h3>

        <div class="rec-resumen-grid">

            <div>

                <small>Costo de ingredientes</small>

                <h2>${moneda(costoIngredientes)}</h2>

            </div>

            <div>

                <small>Costos adicionales</small>

                <h2>${moneda(adicionales)}</h2>

            </div>

            <div>

                <small>Costo total de preparación</small>

                <h2>${moneda(costoTotal)}</h2>

            </div>

            <div>

                <small>Precio de venta</small>

                <h2>${moneda(precio)}</h2>

            </div>

            <div>

                <small>Ganancia estimada</small>

                <h2 style="color:
                    ${ganancia >= 0 ? "#23743B" : "#A52A2A"}">

                    ${moneda(ganancia)}

                </h2>

            </div>

            <div>

                <small>Margen de ganancia</small>

                <h2 style="color:
                    ${ganancia >= 0 ? "#23743B" : "#A52A2A"}">

                    ${precio > 0 ? margen.toFixed(2) + "%" : "—"}

                </h2>

            </div>

        </div>

    `;

}

// =====================================
// GUARDAR Y VERSIONAR RECETAS
// =====================================

function guardarFormularioReceta(event, id) {

    event.preventDefault();

    const error = document.getElementById("errorReceta");

    error.textContent = "";

    const nombre = document.getElementById(
        "recNombre"
    ).value.trim();

    const categoria = document.getElementById(
        "recCategoria"
    ).value;

    const descripcion = document.getElementById(
        "recDescripcion"
    ).value.trim();

    const tiempo = Number(
        document.getElementById("recTiempo").value
    );

    const adicionales = Number(
        document.getElementById("recAdicionales").value
    );

    const precio = Number(
        document.getElementById("recPrecio").value
    );

    if (
        !nombre ||
        !categoriasReceta.includes(categoria) ||
        !Number.isInteger(tiempo) ||
        tiempo <= 0 ||
        !Number.isFinite(precio) ||
        precio <= 0 ||
        !Number.isFinite(adicionales) ||
        adicionales < 0
    ) {

        error.textContent =
            "Complete correctamente los campos obligatorios.";

        return;

    }

    const ingredientes = [];

    const filas = document.querySelectorAll(
        ".rec-ingrediente"
    );

    if (filas.length === 0) {

        error.textContent =
            "Agregue al menos un ingrediente.";

        return;

    }

    for (const fila of filas) {

        const insumoId = Number(
            fila.querySelector(".rec-insumo").value
        );

        const cantidad = Number(
            fila.querySelector(".rec-cantidad").value
        );

        const insumo = insumos.find(
            i => i.id === insumoId
        );

        if (
            !insumo ||
            !insumo.activo ||
            !Number.isFinite(cantidad) ||
            cantidad <= 0
        ) {

            error.textContent =
                "Seleccione insumos activos y cantidades válidas.";

            return;

        }

        if (ingredientes.some(
            i => i.insumoId === insumoId
        )) {

            error.textContent =
                "No puede repetir un ingrediente.";

            return;

        }

        ingredientes.push({

            insumoId: insumo.id,

            nombre: insumo.nombre,

            unidad: insumo.unidad,

            cantidad,

            costoRegistrado: Number(insumo.costo)

        });

    }

    const duplicada = recetas.some(r =>

        r.id !== id &&

        r.nombre.toLowerCase() === nombre.toLowerCase()

    );

    if (duplicada) {

        error.textContent =
            "Ya existe una receta con ese nombre.";

        return;

    }

    const datos = {

        nombre,
        categoria,
        descripcion,
        tiempo,
        adicionales,
        precio,
        ingredientes

    };

    const respaldo = JSON.stringify(recetas);

    const fecha = new Date().toISOString();

    try {

        if (id === null) {

            const nuevoId = Math.max(
                0, ...recetas.map(r => r.id)
            ) + 1;

            recetas.push({

                id: nuevoId,

                ...datos,

                version: 1,

                activo: true,

                fechaRegistro: fecha,

                fechaVersion: fecha,

                motivoVersion: "Creación de la receta",

                historial: []

            });

        } else {

            const receta = recetas.find(r => r.id === id);

            if (!receta) {

                error.textContent =
                    "La receta no existe.";

                return;

            }

            const normalizar = lista =>

                JSON.stringify(

                    lista.map(i => ({

                        insumoId: i.insumoId,

                        cantidad: i.cantidad

                    })).sort(
                        (a, b) => a.insumoId - b.insumoId
                    )

                );

            const cambioComposicion =

                normalizar(receta.ingredientes) !==
                normalizar(ingredientes);

            if (cambioComposicion) {

                const motivo = document.getElementById(
                    "recMotivo"
                ).value.trim();

                if (!motivo) {

                    error.textContent =
                        "Indique el motivo de la modificación.";

                    return;

                }

                const costosAnteriores =
                    calcularCostoReceta(receta);

                receta.historial.push({

                    version: receta.version,

                    nombre: receta.nombre,

                    categoria: receta.categoria,

                    descripcion: receta.descripcion,

                    tiempo: receta.tiempo,

                    precio: receta.precio,

                    adicionales: receta.adicionales,

                    ingredientes: receta.ingredientes.map(i => {

                        const insumo = insumos.find(
                            x => x.id === i.insumoId
                        );

                        return {

                            ...i,

                            costoRegistrado: insumo
                                ? Number(insumo.costo)
                                : i.costoRegistrado

                        };

                    }),

                    costoTotal: costosAnteriores.costoTotal,

                    margen: costosAnteriores.margen,

                    fechaInicio: receta.fechaVersion,

                    fechaFin: fecha,

                    motivo: receta.motivoVersion

                });

                receta.version++;

                receta.fechaVersion = fecha;

                receta.motivoVersion = motivo;

            }

            Object.assign(receta, datos);

            receta.fechaModificacion = fecha;

        }

        guardarRecetas();

    } catch (e) {

        recetas = JSON.parse(respaldo);

        error.textContent =
            "No se pudo guardar la receta.";

        return;

    }

    cerrarModalReceta();

    actualizarIndicadoresRecetas();

    renderizarTablaRecetas();

    alertaReceta(

        "Operación exitosa",

        id === null
            ? "Receta registrada correctamente."
            : "Receta actualizada correctamente."

    );

}

// =====================================
// TABLA DE INGREDIENTES
// =====================================

function tablaIngredientesReceta(lista, historico = false) {

    return `

        <div class="tabla-contenedor">

            <table>

                <thead>

                    <tr>

                        <th>Ingrediente</th>
                        <th>Cantidad</th>
                        <th>Costo unitario</th>
                        <th>Subtotal</th>

                    </tr>

                </thead>

                <tbody>

                    ${lista.map(i => {

                        const insumo = insumos.find(
                            x => x.id === i.insumoId
                        );

                        const costo = !historico && insumo

                            ? Number(insumo.costo)

                            : Number(i.costoRegistrado);

                        return `

                            <tr>

                                <td>
                                    ${seguroReceta(i.nombre)}
                                </td>

                                <td>
                                    ${i.cantidad}
                                    ${seguroReceta(i.unidad)}
                                </td>

                                <td>${moneda(costo)}</td>

                                <td>
                                    ${moneda(costo * i.cantidad)}
                                </td>

                            </tr>

                        `;

                    }).join("")}

                </tbody>

            </table>

        </div>

    `;

}

// =====================================
// DETALLE DE RECETA
// =====================================

function verDetalleReceta(id) {

    const receta = recetas.find(r => r.id === id);

    if (!receta) return;

    const calculo = calcularCostoReceta(receta);

    abrirModalReceta("Detalle de la receta", `

        <div class="rec-identidad"
             style="margin-bottom:25px">

            <div class="rec-avatar">

                <i class="fa-solid fa-utensils"></i>

            </div>

            <div>

                <h3>${seguroReceta(receta.nombre)}</h3>

                <small>

                    ${codigoReceta(receta.id)}
                    | Versión ${receta.version}

                </small>

            </div>

        </div>

        <div class="rec-detalle">

            <div>

                <small>Categoría</small>

                <strong>
                    ${seguroReceta(receta.categoria)}
                </strong>

            </div>

            <div>

                <small>Tiempo de preparación</small>

                <strong>${receta.tiempo} minutos</strong>

            </div>

            <div>

                <small>Estado</small>

                <strong>
                    ${receta.activo ? "Activa" : "Inactiva"}
                </strong>

            </div>

            <div>

                <small>Precio de venta</small>

                <strong>${moneda(receta.precio)}</strong>

            </div>

        </div>

        <p style="margin-bottom:20px">

            ${seguroReceta(
                receta.descripcion || "Sin descripción"
            )}

        </p>

        <h3 style="margin-bottom:15px">Ingredientes</h3>

        ${tablaIngredientesReceta(receta.ingredientes)}

        <div class="rec-resumen">

            <h3>Rentabilidad del plato</h3>

            <div class="rec-resumen-grid">

                <div>

                    <small>Costo de ingredientes</small>

                    <h2>
                        ${moneda(calculo.costoIngredientes)}
                    </h2>

                </div>

                <div>

                    <small>Costos adicionales</small>

                    <h2>${moneda(receta.adicionales)}</h2>

                </div>

                <div>

                    <small>Costo total</small>

                    <h2>${moneda(calculo.costoTotal)}</h2>

                </div>

                <div>

                    <small>Precio de venta</small>

                    <h2>${moneda(receta.precio)}</h2>

                </div>

                <div>

                    <small>Ganancia estimada</small>

                    <h2 style="color:
                        ${calculo.ganancia >= 0
                            ? "#23743B"
                            : "#A52A2A"}">

                        ${moneda(calculo.ganancia)}

                    </h2>

                </div>

                <div>

                    <small>Margen</small>

                    <h2>${calculo.margen.toFixed(2)}%</h2>

                </div>

            </div>

        </div>

        <div class="inv-modal-footer">

            <button class="inv-boton-secundario"
                    onclick="cerrarModalReceta()">

                Cerrar

            </button>

            <button class="inv-boton"
                    onclick="abrirFormularioReceta(${id})">

                <i class="fa-solid fa-pen-to-square"></i>
                Editar receta

            </button>

        </div>

    `);

}

// =====================================
// HISTORIAL DE VERSIONES
// =====================================

function verVersionesReceta(id) {

    const receta = recetas.find(r => r.id === id);

    if (!receta) return;

    const calculo = calcularCostoReceta(receta);

    abrirModalReceta("Historial de versiones", `

        <h3 style="margin-bottom:20px">

            ${seguroReceta(receta.nombre)}

        </h3>

        <div class="rec-version rec-version-actual">

            <h3>Versión ${receta.version}</h3>

            <span class="rec-estado rec-activo">
                Versión actual
            </span>

            <p>

                <strong>Motivo:</strong>

                ${seguroReceta(receta.motivoVersion)}

            </p>

            <p>

                <strong>Inicio:</strong>

                ${new Date(receta.fechaVersion)
                    .toLocaleString("es-HN")}

            </p>

            <p>

                <strong>Costo actual:</strong>

                ${moneda(calculo.costoTotal)}

            </p>

            ${tablaIngredientesReceta(receta.ingredientes)}

        </div>

        ${[...receta.historial].reverse().map(v => `

            <div class="rec-version">

                <h3>Versión ${v.version}</h3>

                <small>Versión histórica</small>

                <p>

                    <strong>Motivo:</strong>

                    ${seguroReceta(v.motivo)}

                </p>

                <p>

                    <strong>Inicio:</strong>

                    ${new Date(v.fechaInicio)
                        .toLocaleString("es-HN")}

                </p>

                <p>

                    <strong>Fin:</strong>

                    ${new Date(v.fechaFin)
                        .toLocaleString("es-HN")}

                </p>

                <p>

                    <strong>Costo al cierre:</strong>

                    ${moneda(v.costoTotal)}

                </p>

                <p>

                    <strong>Precio de venta:</strong>

                    ${moneda(v.precio)}

                </p>

                ${tablaIngredientesReceta(
                    v.ingredientes,
                    true
                )}

            </div>

        `).join("")}

        <div class="inv-modal-footer">

            <button class="inv-boton"
                    onclick="cerrarModalReceta()">

                Cerrar historial

            </button>

        </div>

    `);

}

// =====================================
// ACTIVAR Y DESACTIVAR
// =====================================

async function cambiarEstadoReceta(id) {

    const receta = recetas.find(r => r.id === id);

    if (!receta) return;

    const accion = receta.activo
        ? "Desactivar"
        : "Activar";

    const resultado = await Swal.fire({

        icon: "question",

        title: accion + " receta",

        text: "¿Desea " + accion.toLowerCase() +
              " la receta " + receta.nombre + "?",

        showCancelButton: true,

        confirmButtonText: accion,

        cancelButtonText: "Cancelar",

        confirmButtonColor: "#761B13",

        cancelButtonColor: "#777777",

        iconColor: "#C5A059",

        footer: "CORRALES RESTAURANT"

    });

    if (!resultado.isConfirmed) return;

    const estadoAnterior = receta.activo;

    receta.activo = !receta.activo;

    try {

        guardarRecetas();

    } catch (e) {

        receta.activo = estadoAnterior;

        alertaReceta(
            "Error",
            "No se pudo actualizar la receta.",
            "error"
        );

        return;

    }

    actualizarIndicadoresRecetas();

    renderizarTablaRecetas();

    alertaReceta(

        "Operación exitosa",

        receta.activo

            ? "Receta activada correctamente."

            : "Receta desactivada correctamente."

    );

}
