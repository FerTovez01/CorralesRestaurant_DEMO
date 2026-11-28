
// ====================================
// DATOS DE COMPRAS Y PROVEEDORES
// ====================================

const proveedoresIniciales = [
    {
        id: 1,
        nombre: "Distribuidora de Carnes",
        activo: true
    },
    {
        id: 2,
        nombre: "Comercial de Granos",
        activo: true
    },
    {
        id: 3,
        nombre: "Distribuidora Central",
        activo: true
    },
    {
        id: 4,
        nombre: "Mercado de Vegetales",
        activo: true
    },
    {
        id: 5,
        nombre: "Distribuidora de Alimentos",
        activo: true
    }
];

let proveedores = JSON.parse(
    localStorage.getItem("corrales_proveedores")
) || proveedoresIniciales;

let compras = JSON.parse(
    localStorage.getItem("corrales_compras")
) || [];

function guardarCompras() {

    localStorage.setItem(
        "corrales_compras",
        JSON.stringify(compras)
    );

}

function codigoCompra(id) {

    return "COM-" + String(id).padStart(3, "0");

}

function fechaCompraActual() {

    const fecha = new Date();

    const anio = fecha.getFullYear();

    const mes = String(
        fecha.getMonth() + 1
    ).padStart(2, "0");

    const dia = String(
        fecha.getDate()
    ).padStart(2, "0");

    return `${anio}-${mes}-${dia}`;

}

// ====================================
// INTERFAZ PRINCIPAL DE COMPRAS
// ====================================

function renderizarCompras() {

    const contenedor = document.getElementById(
        "moduloDinamico"
    );

    contenedor.innerHTML = `

        <div class="compra-encabezado">

            <div>
                <h1>Gestión de compras</h1>
                <p>
                    Registro y control de abastecimiento
                    de insumos.
                </p>
            </div>

            <button class="inv-boton"
                    onclick="abrirFormularioCompra()">

                <i class="fa-solid fa-plus"></i>
                Nueva compra

            </button>

        </div>

        <div class="compra-indicadores"
             id="indicadoresCompras">
        </div>

        <article class="compra-panel">

            <h3>Historial de compras</h3>

            <div class="compra-filtros">

                <div class="inv-buscador">

                    <i class="fa-solid fa-magnifying-glass"></i>

                    <input type="text"
                           id="buscarCompra"
                           placeholder="Buscar compra, insumo o proveedor..."
                           oninput="renderizarTablaCompras()">

                </div>

                <select id="filtroProveedorCompra"
                        onchange="renderizarTablaCompras()">

                    <option value="">
                        Todos los proveedores
                    </option>

                    ${proveedores.map(p => `

                        <option value="${p.id}">
                            ${textoSeguro(p.nombre)}
                        </option>

                    `).join("")}

                </select>

                <input type="date"
                       id="filtroFechaCompra"
                       title="Filtrar por fecha"
                       onchange="renderizarTablaCompras()">

            </div>

            <div class="tabla-contenedor">

                <table>

                    <thead>
                        <tr>
                            <th>Código</th>
                            <th>Fecha</th>
                            <th>Proveedor</th>
                            <th>Insumo</th>
                            <th>Cantidad</th>
                            <th>Costo unitario</th>
                            <th>Total</th>
                            <th>Comprobante</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>

                    <tbody id="tablaCompras"></tbody>

                </table>

            </div>

        </article>

        <article class="compra-panel">

            <div class="compra-sugerencias">

                <div>

                    <h3>
                        <i class="fa-solid fa-clipboard-list"></i>
                        Lista sugerida de compras
                    </h3>

                    <p id="resumenComprasSugeridas"></p>

                </div>

                <button class="inv-boton-secundario"
                        onclick="verSugerenciasCompras()">

                    Ver lista sugerida
                    <i class="fa-solid fa-arrow-right"></i>

                </button>

            </div>

        </article>

        <dialog class="compra-modal"
                id="modalCompra">
        </dialog>

    `;

    actualizarIndicadoresCompras();
    renderizarTablaCompras();

}

// ====================================
// INDICADORES
// ====================================

function actualizarIndicadoresCompras() {

    const mesActual = fechaCompraActual().slice(0, 7);

    const comprasMes = compras.filter(c =>
        c.fecha.startsWith(mesActual)
    );

    const totalMes = comprasMes.reduce(
        (suma, c) => suma + c.total, 0
    );

    const porReponer = insumos.filter(i =>
        i.activo && i.existencia <= i.minimo
    ).length;

    const indicadores = [

        {
            titulo: "Compras del mes",
            valor: comprasMes.length,
            icono: "fa-cart-shopping"
        },

        {
            titulo: "Total invertido del mes",
            valor: moneda(totalMes),
            icono: "fa-money-bill-wave"
        },

        {
            titulo: "Proveedores activos",
            valor: proveedores.filter(p => p.activo).length,
            icono: "fa-truck"
        },

        {
            titulo: "Insumos por reponer",
            valor: porReponer,
            icono: "fa-triangle-exclamation"
        }

    ];

    document.getElementById(
        "indicadoresCompras"
    ).innerHTML = indicadores.map(i => `

        <article class="compra-tarjeta">

            <i class="fa-solid ${i.icono}"></i>

            <p>${i.titulo}</p>

            <h2>${i.valor}</h2>

        </article>

    `).join("");

    document.getElementById(
        "resumenComprasSugeridas"
    ).textContent =
        porReponer + " insumos requieren abastecimiento.";

}

// ====================================
// HISTORIAL Y FILTROS
// ====================================

function renderizarTablaCompras() {

    const buscar = document.getElementById(
        "buscarCompra"
    ).value.toLowerCase();

    const proveedor = document.getElementById(
        "filtroProveedorCompra"
    ).value;

    const fecha = document.getElementById(
        "filtroFechaCompra"
    ).value;

    const filtradas = compras.filter(c => {

        const coincide =
            codigoCompra(c.id).toLowerCase().includes(buscar) ||
            c.insumo.toLowerCase().includes(buscar) ||
            c.proveedor.toLowerCase().includes(buscar);

        return coincide &&
            (!proveedor || c.proveedorId === Number(proveedor)) &&
            (!fecha || c.fecha === fecha);

    });

    document.getElementById(
        "tablaCompras"
    ).innerHTML = [...filtradas].reverse().map(c => `

        <tr>

            <td>${codigoCompra(c.id)}</td>

            <td>${c.fecha}</td>

            <td>${textoSeguro(c.proveedor)}</td>

            <td>${textoSeguro(c.insumo)}</td>

            <td>
                ${c.cantidad} ${textoSeguro(c.unidad)}
            </td>

            <td>${moneda(c.costoUnitario)}</td>

            <td><strong>${moneda(c.total)}</strong></td>

            <td>${textoSeguro(c.tipoComprobante)}</td>

            <td>

                <button class="inv-accion"
                        title="Ver detalle"
                        onclick="verDetalleCompra(${c.id})">

                    <i class="fa-solid fa-eye"></i>

                </button>

            </td>

        </tr>

    `).join("") || `

        <tr>
            <td colspan="9" class="inv-vacio">
                No hay compras registradas.
            </td>
        </tr>

    `;

}

// ====================================
// FORMULARIO DE COMPRA
// ====================================

function abrirModalCompra(titulo, contenido) {

    const modal = document.getElementById("modalCompra");

    modal.innerHTML = `

        <div class="inv-modal-header">

            <h3>${titulo}</h3>

            <button class="inv-cerrar"
                    type="button"
                    onclick="cerrarModalCompra()">

                <i class="fa-solid fa-xmark"></i>

            </button>

        </div>

        ${contenido}

    `;

    modal.style.width = "";

    modal.showModal();

}

function cerrarModalCompra() {

    document.getElementById("modalCompra").close();

}

function abrirFormularioCompra(idInsumo = null) {

    const insumosActivos = insumos.filter(i => i.activo);

    const proveedoresActivos = proveedores.filter(
        p => p.activo
    );

    if (!insumosActivos.length || !proveedoresActivos.length) {

        mensajeInventario(
            "Debe tener insumos y proveedores activos."
        );

        return;

    }

    abrirModalCompra("Registrar nueva compra", `

        <form onsubmit="guardarNuevaCompra(event)">

            <div class="inv-campo">

                <label>Fecha de compra</label>

                <input type="date"
                       id="compraFecha"
                       value="${fechaCompraActual()}"
                       max="${fechaCompraActual()}"
                       required>

            </div>

            <div class="inv-campo">

                <label>Proveedor</label>

                <select id="compraProveedor" required>

                    <option value="">
                        Seleccione un proveedor
                    </option>

                    ${proveedoresActivos.map(p => `

                        <option value="${p.id}">
                            ${textoSeguro(p.nombre)}
                        </option>

                    `).join("")}

                </select>

            </div>

            <div class="inv-campo">

                <label>Insumo</label>

                <select id="compraInsumo"
                        onchange="actualizarCalculoCompra()"
                        required>

                    <option value="">
                        Seleccione un insumo
                    </option>

                    ${insumosActivos.map(i => `

                        <option value="${i.id}"
                            ${i.id === idInsumo ? "selected" : ""}>

                            ${textoSeguro(i.nombre)}
                            (${textoSeguro(i.unidad)})

                        </option>

                    `).join("")}

                </select>

            </div>

            <div class="compra-info"
                 id="informacionCompra">

                Seleccione un insumo para consultar
                su existencia actual.

            </div>

            <div class="inv-dos-columnas">

                <div class="inv-campo">

                    <label id="labelCantidadCompra">
                        Cantidad
                    </label>

                    <input type="number"
                           id="compraCantidad"
                           min="0.01"
                           step="0.01"
                           oninput="actualizarCalculoCompra()"
                           required>

                </div>

                <div class="inv-campo">

                    <label>Costo unitario (L)</label>

                    <input type="number"
                           id="compraCosto"
                           min="0.01"
                           step="0.01"
                           oninput="actualizarCalculoCompra()"
                           required>

                </div>

            </div>

            <div class="inv-dos-columnas">

                <div class="inv-campo">

                    <label>Tipo de comprobante</label>

                    <select id="compraTipoComprobante"
                            onchange="cambiarComprobanteCompra()">

                        <option>Factura</option>
                        <option>Recibo</option>
                        <option>Sin comprobante</option>

                    </select>

                </div>

                <div class="inv-campo">

                    <label>Número de comprobante</label>

                    <input type="text"
                           id="compraNumeroComprobante"
                           placeholder="Ej. FAC-0001">

                </div>

            </div>

            <div class="inv-campo" id="campoFotoCompra">

                <label>Fotografía del comprobante</label>

                <div class="compra-adjunto">

                    <i class="fa-solid fa-cloud-arrow-up"></i>

                    <p>
                        Adjunte una fotografía JPG, PNG o WEBP.
                        Máximo 500 KB.
                    </p>

                    <input type="file"
                           id="compraFoto"
                           accept="image/jpeg,image/png,image/webp"
                           onchange="previsualizarComprobante()">

                    <img id="vistaComprobante"
                         class="compra-imagen"
                         alt="Vista previa del comprobante"
                         hidden>

                </div>

            </div>

            <div class="inv-campo">

                <label>Observaciones</label>

                <textarea id="compraObservaciones"
                          placeholder="Observaciones adicionales...">
                </textarea>

            </div>

            <div class="compra-total">

                <p>Total de la compra</p>

                <h2 id="totalCompra">L 0.00</h2>

                <div id="resultadoCompra"
                     style="margin-top:15px;font-size:13px">
                </div>

            </div>

            <div class="compra-error"
                 id="errorCompra"
                 role="alert">
            </div>

            <div class="inv-modal-footer">

                <button type="button"
                        class="inv-boton-secundario"
                        onclick="cerrarModalCompra()">

                    Cancelar

                </button>

                <button type="submit"
                        class="inv-boton"
                        id="btnGuardarCompra">

                    <i class="fa-solid fa-floppy-disk"></i>
                    Guardar compra

                </button>

            </div>

        </form>

    `);

    actualizarCalculoCompra();

}

// ====================================
// CÁLCULOS AUTOMÁTICOS
// ====================================

function actualizarCalculoCompra() {

    const id = Number(
        document.getElementById("compraInsumo").value
    );

    const insumo = insumos.find(i => i.id === id);

    const cantidad = Number(
        document.getElementById("compraCantidad").value
    );

    const costo = Number(
        document.getElementById("compraCosto").value
    );

    const total = cantidad * costo;

    document.getElementById(
        "totalCompra"
    ).textContent = moneda(total);

    if (!insumo) {

        document.getElementById(
            "informacionCompra"
        ).textContent = "Seleccione un insumo.";

        document.getElementById(
            "resultadoCompra"
        ).innerHTML = "";

        return;

    }

    document.getElementById(
        "labelCantidadCompra"
    ).textContent = `Cantidad (${insumo.unidad})`;

    document.getElementById(
        "informacionCompra"
    ).innerHTML = `

        <strong>Existencia actual:</strong>
        ${insumo.existencia} ${textoSeguro(insumo.unidad)}

        <br>

        <strong>Costo unitario actual:</strong>
        ${moneda(insumo.costo)}

    `;

    if (cantidad <= 0 || costo <= 0) {

        document.getElementById(
            "resultadoCompra"
        ).innerHTML = "";

        return;

    }

    const nuevaExistencia =
        insumo.existencia + cantidad;

    const nuevoCosto = (

        insumo.existencia * insumo.costo +
        cantidad * costo

    ) / nuevaExistencia;

    document.getElementById(
        "resultadoCompra"
    ).innerHTML = `

        <strong>Nueva existencia:</strong>
        ${Number(nuevaExistencia.toFixed(2))}
        ${textoSeguro(insumo.unidad)}

        <br><br>

        <strong>Nuevo costo promedio:</strong>
        ${moneda(nuevoCosto)}

    `;

}

// ====================================
// COMPROBANTES
// ====================================

function cambiarComprobanteCompra() {

    const sinComprobante = document.getElementById(
        "compraTipoComprobante"
    ).value === "Sin comprobante";

    document.getElementById(
        "campoFotoCompra"
    ).style.display = sinComprobante ? "none" : "";

    document.getElementById(
        "compraNumeroComprobante"
    ).disabled = sinComprobante;

    if (sinComprobante) {

        document.getElementById("compraFoto").value = "";

        document.getElementById(
            "compraNumeroComprobante"
        ).value = "";

        document.getElementById(
            "vistaComprobante"
        ).hidden = true;

    }

}

function leerFotoCompra(archivo) {

    return new Promise((resolve, reject) => {

        if (!archivo) {

            resolve("");
            return;

        }

        const tiposPermitidos = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!tiposPermitidos.includes(archivo.type)) {

            reject(new Error("Formato de imagen no permitido."));
            return;

        }

        if (archivo.size > 500 * 1024) {

            reject(new Error("La imagen supera los 500 KB."));
            return;

        }

        const lector = new FileReader();

        lector.onload = () => resolve(lector.result);

        lector.onerror = () => reject(
            new Error("No se pudo leer la imagen.")
        );

        lector.readAsDataURL(archivo);

    });

}

async function previsualizarComprobante() {

    const campo = document.getElementById("compraFoto");

    const imagen = document.getElementById(
        "vistaComprobante"
    );

    const error = document.getElementById("errorCompra");

    error.textContent = "";

    try {

        const foto = await leerFotoCompra(campo.files[0]);

        imagen.src = foto;
        imagen.hidden = !foto;

    } catch (e) {

        error.textContent = e.message;

        campo.value = "";
        imagen.hidden = true;

    }

}

// ====================================
// GUARDAR COMPRA
// ====================================

async function guardarNuevaCompra(event) {

    event.preventDefault();

    const error = document.getElementById("errorCompra");

    const boton = document.getElementById(
        "btnGuardarCompra"
    );

    error.textContent = "";

    const fecha = document.getElementById(
        "compraFecha"
    ).value;

    const proveedorId = Number(
        document.getElementById("compraProveedor").value
    );

    const insumoId = Number(
        document.getElementById("compraInsumo").value
    );

    const cantidad = Number(
        document.getElementById("compraCantidad").value
    );

    const costo = Number(
        document.getElementById("compraCosto").value
    );

    const proveedor = proveedores.find(
        p => p.id === proveedorId && p.activo
    );

    const insumo = insumos.find(
        i => i.id === insumoId && i.activo
    );

    if (
        !fecha ||
        fecha > fechaCompraActual() ||
        !proveedor ||
        !insumo ||
        !Number.isFinite(cantidad) ||
        !Number.isFinite(costo) ||
        cantidad <= 0 ||
        costo <= 0
    ) {

        error.textContent =
            "Complete correctamente todos los campos.";

        return;

    }

    boton.disabled = true;

    // Copias para recuperar los datos si falla el guardado

    const respaldoInsumos = JSON.stringify(insumos);

    const respaldoMovimientos = JSON.stringify(movimientos);

    const respaldoCompras = JSON.stringify(compras);

    try {

        const tipoComprobante = document.getElementById(
            "compraTipoComprobante"
        ).value;

        const foto = tipoComprobante === "Sin comprobante"
            ? ""
            : await leerFotoCompra(
                document.getElementById("compraFoto").files[0]
            );

        const id = Math.max(
            0, ...compras.map(c => c.id)
        ) + 1;

        const existenciaAnterior = insumo.existencia;

        const costoAnterior = insumo.costo;

        const nuevaExistencia = Number(
            (existenciaAnterior + cantidad).toFixed(2)
        );

        const total = Number(
            (cantidad * costo).toFixed(2)
        );

        const costoPromedio = Number((

            (
                existenciaAnterior * costoAnterior +
                cantidad * costo
            ) / nuevaExistencia

        ).toFixed(4));

        const nuevaCompra = {

            id,

            fecha,

            proveedorId,

            proveedor: proveedor.nombre,

            insumoId,

            insumo: insumo.nombre,

            unidad: insumo.unidad,

            cantidad,

            costoUnitario: costo,

            total,

            tipoComprobante,

            numeroComprobante: document.getElementById(
                "compraNumeroComprobante"
            ).value.trim(),

            foto,

            observaciones: document.getElementById(
                "compraObservaciones"
            ).value.trim(),

            existenciaAnterior,

            nuevaExistencia,

            costoAnterior,

            costoPromedio,

            fechaRegistro: new Date().toISOString()

        };

        // Actualizar inventario

        insumo.existencia = nuevaExistencia;

        insumo.costo = costoPromedio;

        insumo.ultimoProveedorId = proveedorId;

        // Registrar compra

        compras.push(nuevaCompra);

        // Registrar movimiento de inventario

        movimientos.push({

            insumoId,

            nombre: insumo.nombre,

            fecha: new Date().toISOString(),

            tipo: "Entrada por compra",

            cantidad,

            anterior: existenciaAnterior,

            actual: nuevaExistencia,

            motivo: "Compra " + codigoCompra(id),

            compraId: id

        });

        guardarCompras();

        guardarInventario();

    } catch (e) {

        insumos = JSON.parse(respaldoInsumos);

        movimientos = JSON.parse(respaldoMovimientos);

        compras = JSON.parse(respaldoCompras);

        try {

            guardarCompras();
            guardarInventario();

        } catch (errorGuardado) {

            console.error(errorGuardado);

        }

        error.textContent =
            "No se pudo guardar la compra. " + e.message;

        boton.disabled = false;

        return;

    }

    cerrarModalCompra();

    actualizarIndicadoresCompras();

    renderizarTablaCompras();

    actualizarAlertasInventario();

    mensajeInventario(
        "Compra registrada e inventario actualizado."
    );

}

// ====================================
// DETALLE DE COMPRA
// ====================================

function verDetalleCompra(id) {

    const compra = compras.find(c => c.id === id);

    if (!compra) return;

    const datos = [

        ["Código", codigoCompra(compra.id)],

        ["Fecha", compra.fecha],

        ["Proveedor", compra.proveedor],

        ["Insumo", compra.insumo],

        ["Cantidad", compra.cantidad + " " + compra.unidad],

        ["Costo unitario", moneda(compra.costoUnitario)],

        ["Comprobante", compra.tipoComprobante],

        ["Número de comprobante",
            compra.numeroComprobante || "No registrado"],

        ["Existencia anterior", compra.existenciaAnterior],

        ["Nueva existencia", compra.nuevaExistencia],

        ["Costo anterior", moneda(compra.costoAnterior)],

        ["Costo promedio", moneda(compra.costoPromedio)]

    ];

    abrirModalCompra("Detalle de compra", `

        <div class="compra-detalle">

            ${datos.map(d => `

                <div>

                    <small>${d[0]}</small>

                    <strong>${textoSeguro(d[1])}</strong>

                </div>

            `).join("")}

        </div>

        <div class="compra-total">

            <p>Total de la compra</p>

            <h2>${moneda(compra.total)}</h2>

        </div>

        <div style="margin-top:20px">

            <strong>Observaciones</strong>

            <p style="margin-top:8px">

                ${textoSeguro(
                    compra.observaciones || "Sin observaciones"
                )}

            </p>

        </div>

        ${compra.foto ? `

            <h3 style="margin-top:20px">
                Fotografía del comprobante
            </h3>

            <img id="fotoDetalleCompra"
                 class="compra-imagen"
                 alt="Comprobante de compra">

        ` : ""}

        <div class="inv-modal-footer">

            <button class="inv-boton"
                    onclick="cerrarModalCompra()">

                Cerrar

            </button>

        </div>

    `);

    if (
        compra.foto &&
        /^data:image\/(jpeg|png|webp);base64,/.test(compra.foto)
    ) {

        document.getElementById(
            "fotoDetalleCompra"
        ).src = compra.foto;

    }

}

// ====================================
// LISTA SUGERIDA DE COMPRAS
// ====================================

function verSugerenciasCompras() {

    const sugeridos = insumos.filter(i =>
        i.activo && i.existencia <= i.minimo
    );

    const total = sugeridos.reduce((suma, i) =>

        suma + Math.max(
            0, i.objetivo - i.existencia
        ) * i.costo, 0

    );

    abrirModalCompra("Lista sugerida de compras", `

        <p style="margin-bottom:20px">

            Insumos que alcanzaron su punto de reorden.

        </p>

        <div class="tabla-contenedor">

            <table>

                <thead>

                    <tr>
                        <th>Insumo</th>
                        <th>Existencia</th>
                        <th>Comprar</th>
                        <th>Último proveedor</th>
                        <th>Estimado</th>
                        <th>Acción</th>
                    </tr>

                </thead>

                <tbody>

                    ${sugeridos.map(i => {

                        const cantidad = Math.max(
                            0, i.objetivo - i.existencia
                        );

                        const proveedor = proveedores.find(
                            p => p.id === i.ultimoProveedorId
                        );

                        return `

                            <tr>

                                <td>${textoSeguro(i.nombre)}</td>

                                <td>${i.existencia}</td>

                                <td>
                                    ${Number(cantidad.toFixed(2))}
                                    ${textoSeguro(i.unidad)}
                                </td>

                                <td>
                                    ${textoSeguro(
                                        proveedor
                                            ? proveedor.nombre
                                            : "Sin registro"
                                    )}
                                </td>

                                <td>
                                    ${moneda(cantidad * i.costo)}
                                </td>

                                <td>

                                    <button class="inv-accion"
                                            title="Registrar compra"
                                            onclick="comprarInsumoSugerido(${i.id})">

                                        <i class="fa-solid fa-cart-plus"></i>

                                    </button>

                                </td>

                            </tr>

                        `;

                    }).join("") || `

                        <tr>

                            <td colspan="6" class="inv-vacio">

                                No hay insumos por reponer.

                            </td>

                        </tr>

                    `}

                </tbody>

            </table>

        </div>

        <div class="compra-total">

            <p>Total estimado de abastecimiento</p>

            <h2>${moneda(total)}</h2>

        </div>

        <div class="inv-modal-footer">

            <button class="inv-boton"
                    onclick="cerrarModalCompra()">

                Cerrar

            </button>

        </div>

    `);

    document.getElementById(
        "modalCompra"
    ).style.width = "1000px";

}

function comprarInsumoSugerido(id) {

    const insumo = insumos.find(i => i.id === id);

    if (!insumo) return;

    cerrarModalCompra();

    abrirFormularioCompra(id);

    document.getElementById(
        "compraCantidad"
    ).value = Math.max(
        0, insumo.objetivo - insumo.existencia
    ).toFixed(2);

    document.getElementById(
        "compraCosto"
    ).value = insumo.costo.toFixed(2);

    if (proveedores.some(p =>
        p.id === insumo.ultimoProveedorId && p.activo
    )) {

        document.getElementById(
            "compraProveedor"
        ).value = insumo.ultimoProveedorId;

    }

    actualizarCalculoCompra();

}
