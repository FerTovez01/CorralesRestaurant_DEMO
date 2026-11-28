
// ====================================
// DATOS INICIALES DEL INVENTARIO
// ====================================

const insumosIniciales = [
    {
        id: 1,
        nombre: "Pollo",
        categoria: "Carnes",
        unidad: "lb",
        existencia: 5,
        minimo: 15,
        objetivo: 50,
        costo: 35,
        activo: true
    },
    {
        id: 2,
        nombre: "Arroz",
        categoria: "Granos",
        unidad: "lb",
        existencia: 8,
        minimo: 20,
        objetivo: 50,
        costo: 18,
        activo: true
    },
    {
        id: 3,
        nombre: "Aceite",
        categoria: "Otros",
        unidad: "Unidad",
        existencia: 2,
        minimo: 5,
        objetivo: 12,
        costo: 95,
        activo: true
    },
    {
        id: 4,
        nombre: "Carne de res",
        categoria: "Carnes",
        unidad: "lb",
        existencia: 45,
        minimo: 15,
        objetivo: 60,
        costo: 85,
        activo: true
    },
    {
        id: 5,
        nombre: "Tomate",
        categoria: "Vegetales",
        unidad: "lb",
        existencia: 25,
        minimo: 10,
        objetivo: 40,
        costo: 20,
        activo: true
    },
    {
        id: 6,
        nombre: "Frijoles",
        categoria: "Granos",
        unidad: "lb",
        existencia: 30,
        minimo: 10,
        objetivo: 50,
        costo: 24,
        activo: true
    }
];

let insumos = JSON.parse(
    localStorage.getItem("corrales_insumos")
) || insumosIniciales;

let movimientos = JSON.parse(
    localStorage.getItem("corrales_movimientos")
) || [];

function guardarInventario() {

    localStorage.setItem(
        "corrales_insumos",
        JSON.stringify(insumos)
    );

    localStorage.setItem(
        "corrales_movimientos",
        JSON.stringify(movimientos)
    );

}

// Evitar que los textos ingresados se interpreten como HTML

function textoSeguro(valor) {

    const elemento = document.createElement("div");
    elemento.textContent = String(valor);

    return elemento.innerHTML;

}

function moneda(valor) {

    return "L " + Number(valor).toLocaleString("es-HN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

}

function estadoInsumo(insumo) {

    if (!insumo.activo) {
        return "Inactivo";
    }

    if (insumo.existencia === 0) {
        return "Agotado";
    }

    if (insumo.existencia <= insumo.minimo) {
        return "Stock bajo";
    }

    return "Disponible";

}

function claseEstado(insumo) {

    const estados = {
        "Disponible": "inv-disponible",
        "Stock bajo": "inv-bajo",
        "Agotado": "inv-agotado",
        "Inactivo": "inv-inactivo"
    };

    return estados[estadoInsumo(insumo)];

}

function codigoInsumo(id) {

    return "INS-" + String(id).padStart(3, "0");

}

// ====================================
// INTERFAZ PRINCIPAL
// ====================================

function renderizarInventario() {

    const contenedor =
        document.getElementById("moduloDinamico");

    contenedor.innerHTML = `

        <div class="inv-encabezado">

            <div>
                <h1>Inventario de insumos</h1>
                <p>Control de existencias y puntos de reorden.</p>
            </div>

            <button class="inv-boton"
                    onclick="abrirFormularioInsumo()">
                <i class="fa-solid fa-plus"></i>
                Nuevo insumo
            </button>

        </div>

        <div class="inv-indicadores"
             id="indicadoresInventario">
        </div>

        <article class="inv-panel">

            <h3>Listado de insumos</h3>

            <div class="inv-filtros">

                <div class="inv-buscador">

                    <i class="fa-solid fa-magnifying-glass"></i>

                    <input type="text"
                           id="buscarInsumo"
                           placeholder="Buscar por nombre o código..."
                           oninput="renderizarTablaInventario()">

                </div>

                <select id="filtroCategoria"
                        onchange="renderizarTablaInventario()">

                    <option value="">Todas las categorías</option>
                    <option>Carnes</option>
                    <option>Granos</option>
                    <option>Vegetales</option>
                    <option>Lácteos</option>
                    <option>Bebidas</option>
                    <option>Otros</option>

                </select>

                <select id="filtroEstado"
                        onchange="renderizarTablaInventario()">

                    <option value="">Todos los estados</option>
                    <option>Disponible</option>
                    <option>Stock bajo</option>
                    <option>Agotado</option>
                    <option>Inactivo</option>

                </select>

            </div>

            <div class="tabla-contenedor">

                <table>

                    <thead>
                        <tr>
                            <th>Código</th>
                            <th>Insumo</th>
                            <th>Categoría</th>
                            <th>Unidad</th>
                            <th>Existencia</th>
                            <th>Punto de reorden</th>
                            <th>Costo unitario</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>

                    <tbody id="tablaInventario"></tbody>

                </table>

            </div>

        </article>

        <div class="inv-filtros">

            <button class="inv-boton-secundario"
                    onclick="verMovimientos()">

                <i class="fa-solid fa-clock-rotate-left"></i>
                Historial de movimientos

            </button>

            <button class="inv-boton-secundario"
                    onclick="verComprasSugeridas()">

                <i class="fa-solid fa-cart-shopping"></i>
                Lista sugerida de compras

            </button>

        </div>

        <dialog class="inv-modal" id="modalInventario">
        </dialog>

    `;

    actualizarIndicadoresInventario();
    renderizarTablaInventario();

}

// ====================================
// INDICADORES
// ====================================

function actualizarIndicadoresInventario() {

    const activos = insumos.filter(i => i.activo);

    const indicadores = [
        {
            titulo: "Insumos activos",
            valor: activos.length,
            icono: "fa-boxes-stacked"
        },
        {
            titulo: "Stock bajo",
            valor: activos.filter(i =>
                estadoInsumo(i) === "Stock bajo"
            ).length,
            icono: "fa-triangle-exclamation"
        },
        {
            titulo: "Disponibles",
            valor: activos.filter(i =>
                estadoInsumo(i) === "Disponible"
            ).length,
            icono: "fa-circle-check"
        },
        {
            titulo: "Agotados",
            valor: activos.filter(i =>
                estadoInsumo(i) === "Agotado"
            ).length,
            icono: "fa-box-open"
        }
    ];

    document.getElementById(
        "indicadoresInventario"
    ).innerHTML = indicadores.map(i => `

        <article class="inv-tarjeta">
            <i class="fa-solid ${i.icono}"></i>
            <p>${i.titulo}</p>
            <h2>${i.valor}</h2>
        </article>

    `).join("");

}

// ====================================
// TABLA Y FILTROS
// ====================================

function renderizarTablaInventario() {

    const busqueda = document.getElementById(
        "buscarInsumo"
    ).value.toLowerCase();

    const categoria = document.getElementById(
        "filtroCategoria"
    ).value;

    const estado = document.getElementById(
        "filtroEstado"
    ).value;

    const filtrados = insumos.filter(i => {

        const coincideBusqueda =
            i.nombre.toLowerCase().includes(busqueda) ||
            codigoInsumo(i.id).toLowerCase().includes(busqueda);

        return coincideBusqueda &&
            (!categoria || i.categoria === categoria) &&
            (!estado || estadoInsumo(i) === estado);

    });

    const tabla = document.getElementById(
        "tablaInventario"
    );

    if (filtrados.length === 0) {

        tabla.innerHTML = `
            <tr>
                <td colspan="9" class="inv-vacio">
                    No se encontraron insumos.
                </td>
            </tr>
        `;

        return;

    }

    tabla.innerHTML = filtrados.map(i => `

        <tr>

            <td>${codigoInsumo(i.id)}</td>

            <td><strong>${textoSeguro(i.nombre)}</strong></td>

            <td>${textoSeguro(i.categoria)}</td>

            <td>${textoSeguro(i.unidad)}</td>

            <td>${i.existencia}</td>

            <td>${i.minimo}</td>

            <td>${moneda(i.costo)}</td>

            <td>
                <span class="estado ${claseEstado(i)}">
                    ${estadoInsumo(i)}
                </span>
            </td>

            <td>

                <div class="inv-acciones">

                    <button class="inv-accion"
                            title="Editar insumo"
                            onclick="abrirFormularioInsumo(${i.id})">
                        <i class="fa-solid fa-pen"></i>
                    </button>

                    <button class="inv-accion"
                            title="Ajustar existencia"
                            ${!i.activo ? "disabled" : ""}
                            onclick="abrirAjuste(${i.id})">
                        <i class="fa-solid fa-sliders"></i>
                    </button>

                    <button class="inv-accion"
                            title="${i.activo ? "Inactivar" : "Activar"}"
                            onclick="cambiarEstadoInsumo(${i.id})">

                        <i class="fa-solid ${
                            i.activo ? "fa-ban" : "fa-check"
                        }"></i>

                    </button>

                </div>

            </td>

        </tr>

    `).join("");

}

// ====================================
// VENTANAS EMERGENTES
// ====================================

function abrirModalInventario(titulo, contenido) {

    const modal = document.getElementById(
        "modalInventario"
    );

    modal.innerHTML = `

        <div class="inv-modal-header">

            <h3>${titulo}</h3>

            <button class="inv-cerrar"
                    onclick="cerrarModalInventario()">

                <i class="fa-solid fa-xmark"></i>

            </button>

        </div>

        ${contenido}

    `;

  modal.style.width = "";
modal.showModal();

}

function cerrarModalInventario() {

    document.getElementById(
        "modalInventario"
    ).close();

}

function mensajeInventario(texto) {

    document.querySelector(".inv-toast")?.remove();

    const mensaje = document.createElement("div");

    mensaje.className = "inv-toast";

    mensaje.textContent = texto;

    document.body.appendChild(mensaje);

    setTimeout(() => mensaje.remove(), 3000);

}

// ====================================
// REGISTRAR Y EDITAR INSUMOS
// ====================================

function abrirFormularioInsumo(id = null) {

    const insumo = insumos.find(i => i.id === id);

    abrirModalInventario(
        insumo ? "Editar insumo" : "Registrar nuevo insumo",

        `
        <form onsubmit="guardarInsumo(event, ${id})">

            <div class="inv-campo">

                <label>Nombre del insumo</label>

                <input id="invNombre"
                       type="text"
                       placeholder="Ej. Harina"
                       required>

            </div>

            <div class="inv-dos-columnas">

                <div class="inv-campo">

                    <label>Categoría</label>

                    <select id="invCategoria" required>

                        <option>Carnes</option>
                        <option>Granos</option>
                        <option>Vegetales</option>
                        <option>Lácteos</option>
                        <option>Bebidas</option>
                        <option>Otros</option>

                    </select>

                </div>

                <div class="inv-campo">

                    <label>Unidad de medida</label>

                    <select id="invUnidad"
                            ${insumo ? "disabled" : ""}>

                        <option>lb</option>
                        <option>kg</option>
                        <option>Unidad</option>
                        <option>Litro</option>
                        <option>Gramo</option>

                    </select>

                </div>

            </div>

            <div class="inv-dos-columnas">

                <div class="inv-campo">

                    <label>Existencia inicial</label>

                    <input id="invExistencia"
                           type="number"
                           min="0"
                           step="0.01"
                           value="0"
                           ${insumo ? "disabled" : ""}
                           required>

                </div>

                <div class="inv-campo">

                    <label>Punto de reorden</label>

                    <input id="invMinimo"
                           type="number"
                           min="0"
                           step="0.01"
                           required>

                </div>

            </div>

            <div class="inv-dos-columnas">

                <div class="inv-campo">

                    <label>Existencia objetivo</label>

                    <input id="invObjetivo"
                           type="number"
                           min="0"
                           step="0.01"
                           required>

                </div>

                <div class="inv-campo">

                    <label>Costo unitario (L)</label>

                    <input id="invCosto"
                           type="number"
                           min="0"
                           step="0.01"
                           required>

                </div>

            </div>

            <div class="inv-modal-footer">

                <button type="button"
                        class="inv-boton-secundario"
                        onclick="cerrarModalInventario()">

                    Cancelar

                </button>

                <button type="submit" class="inv-boton">
                    Guardar insumo
                </button>

            </div>

        </form>
        `
    );

    if (insumo) {

        document.getElementById("invNombre").value =
            insumo.nombre;

        document.getElementById("invCategoria").value =
            insumo.categoria;

        document.getElementById("invUnidad").value =
            insumo.unidad;

        document.getElementById("invExistencia").value =
            insumo.existencia;

        document.getElementById("invMinimo").value =
            insumo.minimo;

        document.getElementById("invObjetivo").value =
            insumo.objetivo;

        document.getElementById("invCosto").value =
            insumo.costo;

    }

}

function guardarInsumo(event, id) {

    event.preventDefault();

    const nombre = document.getElementById(
        "invNombre"
    ).value.trim();

    const minimo = Number(
        document.getElementById("invMinimo").value
    );

    const objetivo = Number(
        document.getElementById("invObjetivo").value
    );

    if (!nombre) {
        alert("Ingrese el nombre del insumo.");
        return;
    }

    if (objetivo < minimo) {
        alert("La existencia objetivo debe ser mayor o igual al punto de reorden.");
        return;
    }

    const duplicado = insumos.some(i =>
        i.id !== id &&
        i.nombre.toLowerCase() === nombre.toLowerCase()
    );

    if (duplicado) {
        alert("Ya existe un insumo con ese nombre.");
        return;
    }

    const datos = {

        nombre,

        categoria: document.getElementById(
            "invCategoria"
        ).value,

        unidad: document.getElementById(
            "invUnidad"
        ).value,

        existencia: Number(
            document.getElementById("invExistencia").value
        ),

        minimo,

        objetivo,

        costo: Number(
            document.getElementById("invCosto").value
        )

    };

    if (id === null) {

        const nuevoId =
            Math.max(0, ...insumos.map(i => i.id)) + 1;

        insumos.push({
            id: nuevoId,
            ...datos,
            activo: true
        });

        if (datos.existencia > 0) {

            movimientos.push({
                insumoId: nuevoId,
                nombre: datos.nombre,
                fecha: new Date().toISOString(),
                tipo: "Entrada inicial",
                cantidad: datos.existencia,
                anterior: 0,
                actual: datos.existencia,
                motivo: "Registro inicial del insumo"
            });

        }

    } else {

        const insumo = insumos.find(i => i.id === id);

        Object.assign(insumo, datos);

    }

    guardarInventario();
    cerrarModalInventario();
    actualizarIndicadoresInventario();
    renderizarTablaInventario();
    actualizarAlertasInventario();

    mensajeInventario("Insumo guardado correctamente.");

}

// ====================================
// AJUSTES DE INVENTARIO
// ====================================

function abrirAjuste(id) {

    const insumo = insumos.find(i => i.id === id);

    if (!insumo || !insumo.activo) return;

    abrirModalInventario("Ajustar existencia", `

        <p>
            <strong>Insumo:</strong>
            ${textoSeguro(insumo.nombre)}
        </p>

        <p style="margin:10px 0 20px">

            Existencia actual:
            <strong>
                ${insumo.existencia} ${textoSeguro(insumo.unidad)}
            </strong>

        </p>

        <form onsubmit="guardarAjuste(event, ${id})">

            <div class="inv-campo">

                <label>Tipo de movimiento</label>

                <select id="tipoAjuste">
                    <option>Entrada</option>
                    <option>Salida</option>
                </select>

            </div>

            <div class="inv-campo">

                <label>Cantidad</label>

                <input type="number"
                       id="cantidadAjuste"
                       min="0.01"
                       step="0.01"
                       required>

            </div>

            <div class="inv-campo">

                <label>Justificación del ajuste</label>

                <textarea id="motivoAjuste"
                          placeholder="Explique el motivo..."
                          required></textarea>

            </div>

            <div class="inv-modal-footer">

                <button type="button"
                        class="inv-boton-secundario"
                        onclick="cerrarModalInventario()">

                    Cancelar

                </button>

                <button class="inv-boton" type="submit">
                    Guardar ajuste
                </button>

            </div>

        </form>

    `);

}

function guardarAjuste(event, id) {

    event.preventDefault();

    const insumo = insumos.find(i => i.id === id);

    if (!insumo || !insumo.activo) return;

    const tipo = document.getElementById(
        "tipoAjuste"
    ).value;

    const cantidad = Number(
        document.getElementById("cantidadAjuste").value
    );

    const motivo = document.getElementById(
        "motivoAjuste"
    ).value.trim();

    if (!motivo || cantidad <= 0 ||
        !Number.isFinite(cantidad)) {

        alert("Complete correctamente todos los campos.");
        return;

    }

    const anterior = insumo.existencia;

    const actual = Number((
        tipo === "Entrada"
            ? anterior + cantidad
            : anterior - cantidad
    ).toFixed(2));

    if (actual < 0) {

        alert("No hay existencia suficiente.");
        return;

    }

    insumo.existencia = actual;

    movimientos.push({

        insumoId: id,
        nombre: insumo.nombre,
        fecha: new Date().toISOString(),
        tipo,
        cantidad,
        anterior,
        actual,
        motivo

    });

    guardarInventario();
    cerrarModalInventario();
    actualizarIndicadoresInventario();
    renderizarTablaInventario();
    actualizarAlertasInventario();

    mensajeInventario("Ajuste registrado correctamente.");

}

// ====================================
// ACTIVAR E INACTIVAR INSUMOS
// ====================================

function cambiarEstadoInsumo(id) {

    const insumo = insumos.find(i => i.id === id);

    const accion = insumo.activo
        ? "Inactivar"
        : "Activar";

    abrirModalInventario(`${accion} insumo`, `

        <p>
            ¿Desea ${accion.toLowerCase()} el insumo
            <strong>${textoSeguro(insumo.nombre)}</strong>?
        </p>

        <div class="inv-modal-footer">

            <button class="inv-boton-secundario"
                    onclick="cerrarModalInventario()">
                Cancelar
            </button>

            <button class="inv-boton"
                    onclick="confirmarEstadoInsumo(${id})">
                Confirmar
            </button>

        </div>

    `);

}

function confirmarEstadoInsumo(id) {

    const insumo = insumos.find(i => i.id === id);

    insumo.activo = !insumo.activo;

    guardarInventario();
    cerrarModalInventario();
    actualizarIndicadoresInventario();
    renderizarTablaInventario();
    actualizarAlertasInventario();

    mensajeInventario("Estado actualizado correctamente.");

}

// ====================================
// HISTORIAL DE MOVIMIENTOS
// ====================================

function verMovimientos() {

    const filas = [...movimientos].reverse().map(m => `

        <tr>
            <td>${new Date(m.fecha).toLocaleString("es-HN")}</td>
            <td>${textoSeguro(m.nombre)}</td>
            <td>${textoSeguro(m.tipo)}</td>
            <td>${m.cantidad}</td>
            <td>${m.anterior}</td>
            <td>${m.actual}</td>
            <td>${textoSeguro(m.motivo)}</td>
        </tr>

    `).join("");

    abrirModalInventario("Historial de movimientos", `

        <div class="tabla-contenedor">

            <table>

                <thead>
                    <tr>
                        <th>Fecha</th>
                        <th>Insumo</th>
                        <th>Tipo</th>
                        <th>Cantidad</th>
                        <th>Anterior</th>
                        <th>Actual</th>
                        <th>Motivo</th>
                    </tr>
                </thead>

                <tbody>

                    ${filas || `
                        <tr>
                            <td colspan="7" class="inv-vacio">
                                No hay movimientos registrados.
                            </td>
                        </tr>
                    `}

                </tbody>

            </table>

        </div>

        <div class="inv-modal-footer">

            <button class="inv-boton"
                    onclick="cerrarModalInventario()">
                Cerrar
            </button>

        </div>

    `);

    document.getElementById(
        "modalInventario"
    ).style.width = "1000px";

}

// ====================================
// LISTA SUGERIDA DE COMPRAS
// ====================================

function verComprasSugeridas() {

    const sugeridos = insumos.filter(i =>
        i.activo && i.existencia <= i.minimo
    );

    const total = sugeridos.reduce((suma, i) =>

        suma + Math.max(
            0, i.objetivo - i.existencia
        ) * i.costo, 0

    );

    abrirModalInventario("Lista sugerida de compras", `

        <p>Insumos que alcanzaron su punto de reorden.</p>

        <div class="tabla-contenedor">

            <table>

                <thead>
                    <tr>
                        <th>Insumo</th>
                        <th>Existencia</th>
                        <th>Objetivo</th>
                        <th>Cantidad sugerida</th>
                        <th>Costo estimado</th>
                    </tr>
                </thead>

                <tbody>

                    ${sugeridos.map(i => {

                        const cantidad = Math.max(
                            0, i.objetivo - i.existencia
                        );

                        return `

                            <tr>
                                <td>${textoSeguro(i.nombre)}</td>
                                <td>${i.existencia}</td>
                                <td>${i.objetivo}</td>
                                <td>${cantidad} ${textoSeguro(i.unidad)}</td>
                                <td>${moneda(cantidad * i.costo)}</td>
                            </tr>

                        `;

                    }).join("") || `
                        <tr>
                            <td colspan="5" class="inv-vacio">
                                No hay compras sugeridas.
                            </td>
                        </tr>
                    `}

                </tbody>

            </table>

        </div>

        <h3 style="margin-top:20px;color:var(--vino)">
            Total estimado: ${moneda(total)}
        </h3>

        <div class="inv-modal-footer">

            <button class="inv-boton"
                    onclick="cerrarModalInventario()">
                Cerrar
            </button>

        </div>

    `);

    document.getElementById(
        "modalInventario"
    ).style.width = "850px";

}

// ====================================
// NOTIFICACIONES AUTOMÁTICAS
// ====================================

let alertasLeidas = JSON.parse(
    localStorage.getItem("corrales_alertas_leidas")
) || {};

function actualizarAlertasInventario() {

    const alertas = insumos.filter(i =>
        i.activo && i.existencia <= i.minimo
    );

    // Eliminar el estado leído cuando se resuelve una alerta

    Object.keys(alertasLeidas).forEach(id => {

        if (!alertas.some(i => i.id === Number(id))) {
            delete alertasLeidas[id];
        }

    });

    localStorage.setItem(
        "corrales_alertas_leidas",
        JSON.stringify(alertasLeidas)
    );

    const pendientes = alertas.filter(i =>
        alertasLeidas[i.id] !== i.existencia
    );

    const lista = document.querySelector(
        ".notificaciones-lista"
    );

    const contador = document.getElementById(
        "contadorNotificaciones"
    );

    const resumen = document.getElementById(
        "resumenNotificaciones"
    );

    const boton = document.getElementById(
        "marcarLeidas"
    );

    if (!lista || !contador || !resumen || !boton) return;

    lista.innerHTML = alertas.map(i => `

        <div class="notificacion-item ${
            alertasLeidas[i.id] !== i.existencia
                ? "no-leida" : ""
        }">

            <div class="notificacion-icono">

                <i class="fa-solid fa-triangle-exclamation"></i>

            </div>

            <div class="notificacion-texto">

                <strong>
                    ${estadoInsumo(i)}:
                    ${textoSeguro(i.nombre)}
                </strong>

                <p>
                    Existencia actual:
                    ${i.existencia} ${textoSeguro(i.unidad)}
                </p>

                <small>
                    Punto de reorden: ${i.minimo}
                </small>

            </div>

            <span class="punto-notificacion"></span>

        </div>

    `).join("") || `

        <div class="inv-vacio">
            No hay alertas de inventario.
        </div>

    `;

    contador.textContent = pendientes.length;

    contador.style.display =
        pendientes.length ? "grid" : "none";

    resumen.textContent = pendientes.length
        ? "Tienes " + pendientes.length + " notificaciones nuevas"
        : "No tienes notificaciones nuevas";

    boton.disabled = pendientes.length === 0;

    boton.innerHTML = `
        <i class="fa-solid fa-check-double"></i>
        ${pendientes.length
            ? "Marcar todas como leídas"
            : "Todas las notificaciones están leídas"}
    `;

    actualizarDashboardInventario(alertas);

}

function marcarAlertasInventarioLeidas() {

    insumos.filter(i =>
        i.activo && i.existencia <= i.minimo
    ).forEach(i => {

        alertasLeidas[i.id] = i.existencia;

    });

    localStorage.setItem(
        "corrales_alertas_leidas",
        JSON.stringify(alertasLeidas)
    );

    actualizarAlertasInventario();

}

// ====================================
// ACTUALIZAR DASHBOARD
// ====================================

function actualizarDashboardInventario(alertas) {

    const indicador = document.querySelector(
        "#inicio .indicadores .tarjeta:nth-child(3) h2"
    );

    if (indicador) {
        indicador.textContent = alertas.length;
    }

    const panel = document.querySelector(
        "#inicio .paneles .panel:nth-child(2)"
    );

    if (!panel) return;

    panel.querySelectorAll(".alerta")
        .forEach(a => a.remove());

    panel.querySelector(".sin-alertas")?.remove();

    const boton = document.getElementById(
        "verInventario"
    );

    if (!boton) return;

    if (alertas.length === 0) {

        boton.insertAdjacentHTML("beforebegin", `
            <p class="sin-alertas" style="padding:20px 0">
                No hay insumos en punto de reorden.
            </p>
        `);

    }

    alertas.forEach(i => {

        boton.insertAdjacentHTML("beforebegin", `

            <div class="alerta">

                <i class="fa-solid fa-triangle-exclamation"></i>

                <div>

                    <strong>${textoSeguro(i.nombre)}</strong>

                    <small>
                        Existencia: ${i.existencia}
                        ${textoSeguro(i.unidad)}
                    </small>

                </div>

                <span class="estado ${claseEstado(i)}">
                    ${estadoInsumo(i)}
                </span>

            </div>

        `);

    });

}
