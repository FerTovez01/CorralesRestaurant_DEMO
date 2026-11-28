
// =====================================
// GESTIÓN DE CLIENTES - CAJA
// CORRALES RESTAURANT
// =====================================

function renderizarClientesCaja() {

    document.getElementById(
        "moduloDinamico"
    ).innerHTML = `

        <div class="cli-encabezado">

            <div>

                <h1>Gestión de clientes</h1>

                <p>

                    Consulta los clientes y su
                    historial de pedidos.

                </p>

            </div>

            <button class="cli-boton"
                onclick="mostrarModuloCaja('nuevoPedido')">

                <i class="fa-solid fa-plus"></i>

                Nuevo pedido

            </button>

        </div>

        <div class="cli-indicadores"
            id="indicadoresClientesCaja">
        </div>

        <article class="cli-panel">

            <h3>

                <i class="fa-solid fa-users"></i>

                Directorio de clientes

            </h3>

            <p class="cli-descripcion">

                Los clientes se identifican mediante
                su número de teléfono registrado
                en los pedidos.

            </p>

            <div class="cli-filtros">

                <div class="cli-buscador">

                    <i class="fa-solid fa-magnifying-glass"></i>

                    <input id="cliBuscar"
                        placeholder="Buscar nombre o teléfono..."
                        oninput="renderizarTablaClientesCaja()">

                </div>

                <select id="cliTipo"
                    onchange="renderizarTablaClientesCaja()">

                    <option value="">
                        Todos los clientes
                    </option>

                    <option value="recurrente">
                        Clientes recurrentes
                    </option>

                    <option value="nuevo">
                        Clientes no recurrentes
                    </option>

                </select>

                <button class="cli-secundario"
                    onclick="limpiarFiltrosClientesCaja()">

                    <i class="fa-solid fa-filter-circle-xmark"></i>

                    Limpiar

                </button>

            </div>

            <p id="cliResultados"
                class="cli-descripcion">
            </p>

            <div class="tabla-contenedor">

                <table class="caja-tabla">

                    <thead>

                        <tr>

                            <th>Cliente</th>

                            <th>Teléfono</th>

                            <th>Pedidos</th>

                            <th>Total entregado</th>

                            <th>Último pedido</th>

                            <th>Tipo</th>

                            <th>Acciones</th>

                        </tr>

                    </thead>

                    <tbody id="tablaClientesCaja">
                    </tbody>

                </table>

            </div>

            <div class="cli-aviso">

                <i class="fa-solid fa-circle-info"></i>

                Los clientes que no proporcionen
                un teléfono válido permanecerán
                como consumidores finales en sus pedidos.

                No es obligatorio crear una cuenta.

            </div>

        </article>

        <dialog id="modalClienteCaja"
            class="cli-modal">
        </dialog>

    `;

    actualizarClientesCaja();

}


// =====================================
// ACTUALIZAR MÓDULO
// =====================================

function actualizarClientesCaja() {

    if (!document.getElementById(
        "tablaClientesCaja"
    )) return;

    actualizarIndicadoresClientesCaja();

    renderizarTablaClientesCaja();

}

// =====================================
// INDICADORES
// =====================================

function actualizarIndicadoresClientesCaja() {

    const clientes = obtenerClientes();

    const tarjetas = [

        {

            titulo: "Clientes registrados",

            valor: clientes.length,

            icono: "fa-users"

        },

        {

            titulo: "Clientes recurrentes",

            valor: clientes.filter(
                c => c.recurrente
            ).length,

            icono: "fa-user-check"

        },

        {

            titulo: "Pedidos asociados",

            valor: clientes.reduce(

                (total, c) =>
                    total + c.totalPedidos,

                0

            ),

            icono: "fa-clipboard-list"

        }

    ];

    document.getElementById(
        "indicadoresClientesCaja"
    ).innerHTML = tarjetas.map(t => `

        <article class="cli-tarjeta">

            <div class="cli-icono">

                <i class="fa-solid ${t.icono}"></i>

            </div>

            <p>${t.titulo}</p>

            <h2>${t.valor}</h2>

        </article>

    `).join("");

}


// =====================================
// TABLA DE CLIENTES
// =====================================

function renderizarTablaClientesCaja() {

    const tabla = document.getElementById(
        "tablaClientesCaja"
    );

    if (!tabla) return;

    const buscar = document.getElementById(
        "cliBuscar"
    ).value;

    const tipo = document.getElementById(
        "cliTipo"
    ).value;

    const clientes = buscarClientes(buscar)

        .filter(c =>

            !tipo ||

            (tipo === "recurrente" &&
                c.recurrente) ||

            (tipo === "nuevo" &&
                !c.recurrente)

        );

    document.getElementById(
        "cliResultados"
    ).textContent =

        `${clientes.length} cliente(s) encontrado(s).`;

    if (!clientes.length) {

        tabla.innerHTML = `

            <tr>

                <td colspan="7"
                    class="cli-vacio">

                    <i class="fa-solid fa-users"></i>

                    No existen clientes para mostrar.

                </td>

            </tr>

        `;

        return;

    }

    tabla.innerHTML = clientes.map(c => `

        <tr>

            <td>

                <div class="cli-identidad">

                    <div class="cli-avatar">

                        ${seguroPedido(
                            inicialesCliente(c.nombre)
                        )}

                    </div>

                    <div>

                        <strong>

                            ${seguroPedido(c.nombre)}

                        </strong>

                        <small>

                            ${c.entregados} entregado(s)

                        </small>

                    </div>

                </div>

            </td>

            <td>

                ${formatoTelefonoCliente(c.telefono)}

            </td>

            <td>${c.totalPedidos}</td>

            <td>

                <strong>

                    ${monedaPedido(c.totalHistorico)}

                </strong>

            </td>

            <td>

                ${fechaHoraPedido(c.ultimoPedido)}

            </td>

            <td>

                <span class="cli-estado
                    ${c.recurrente
                        ? "cli-recurrente"
                        : "cli-nuevo"}">

                    ${c.recurrente
                        ? "Recurrente"
                        : "No recurrente"}

                </span>

            </td>

            <td>

                <div class="cli-acciones">

                    <button class="caja-accion"
                        title="Ver cliente"
                        onclick="verDetalleClienteCaja(
                            '${c.telefono}'
                        )">

                        <i class="fa-solid fa-eye"></i>

                    </button>

                    <button class="caja-accion"
                        title="Registrar nuevo pedido"
                        onclick="nuevoPedidoDesdeCliente(
                            '${c.telefono}'
                        )">

                        <i class="fa-solid fa-cart-plus"></i>

                    </button>

                </div>

            </td>

        </tr>

    `).join("");

}


// =====================================
// LIMPIAR FILTROS
// =====================================

function limpiarFiltrosClientesCaja() {

    document.getElementById(
        "cliBuscar"
    ).value = "";

    document.getElementById(
        "cliTipo"
    ).value = "";

    if (typeof sincronizarSelectoresCR === "function") {

        sincronizarSelectoresCR();

    }

    renderizarTablaClientesCaja();

}

// =====================================
// VENTANA MODAL
// =====================================

function abrirModalClienteCaja(titulo, contenido) {

    const modal = document.getElementById(
        "modalClienteCaja"
    );

    modal.innerHTML = `

        <div class="cli-modal-header">

            <h2>${seguroPedido(titulo)}</h2>

            <button class="cli-cerrar"
                aria-label="Cerrar"
                onclick="cerrarModalClienteCaja()">

                <i class="fa-solid fa-xmark"></i>

            </button>

        </div>

        ${contenido}

    `;

    if (!modal.open) {

        modal.showModal();

    }

}

function cerrarModalClienteCaja() {

    const modal = document.getElementById(
        "modalClienteCaja"
    );

    if (modal?.open) {

        modal.close();

    }

}


// =====================================
// DETALLE DEL CLIENTE
// =====================================

function verDetalleClienteCaja(telefono) {

    const cliente =
        buscarClientePorTelefono(telefono);

    if (!cliente) {

        mensajeCaja(

            "No se encontró el cliente.",

            "warning"

        );

        return;

    }

    abrirModalClienteCaja(

        "Detalle del cliente",

        `

        <div class="cli-modal-body">

            <div class="cli-perfil">

                <div class="cli-perfil-avatar">

                    ${seguroPedido(
                        inicialesCliente(cliente.nombre)
                    )}

                </div>

                <div>

                    <h3>

                        ${seguroPedido(cliente.nombre)}

                    </h3>

                    <p>

                        <i class="fa-solid fa-phone"></i>

                        ${formatoTelefonoCliente(
                            cliente.telefono
                        )}

                    </p>

                    <span class="cli-estado
                        ${cliente.recurrente
                            ? "cli-recurrente"
                            : "cli-nuevo"}">

                        ${cliente.recurrente
                            ? "Cliente recurrente"
                            : "Cliente no recurrente"}

                    </span>

                </div>

            </div>

            <div class="cli-resumen">

                <div class="cli-resumen-item">

                    <small>Pedidos realizados</small>

                    <h3>${cliente.totalPedidos}</h3>

                </div>

                <div class="cli-resumen-item">

                    <small>Pedidos entregados</small>

                    <h3>${cliente.entregados}</h3>

                </div>

                <div class="cli-resumen-item">

                    <small>Total histórico entregado</small>

                    <h3>

                        ${monedaPedido(
                            cliente.totalHistorico
                        )}

                    </h3>

                </div>

            </div>

            <h3 class="cli-subtitulo">

                <i class="fa-solid fa-location-dot"></i>

                Direcciones de entrega

            </h3>

            ${cliente.direcciones.length

                ? cliente.direcciones.map((d, i) => `

                    <div class="cli-direccion">

                        <i class="fa-solid fa-map-location-dot"></i>

                        <div class="cli-direccion-info">

                            <strong>

                                ${seguroPedido(
                                    d.zona || "Sin zona"
                                )}

                            </strong>

                            <p>

                                ${seguroPedido(d.direccion)}

                            </p>

                            <p>

                                Referencia:

                                ${seguroPedido(
                                    d.referencia ||
                                    "No registrada"
                                )}

                            </p>

                            <small>

                                Último registro:

                                ${fechaHoraPedido(d.fecha)}

                            </small>

                        </div>

                        <button class="cli-secundario"
                            onclick="nuevoPedidoDesdeCliente(
                                '${cliente.telefono}',
                                ${i}
                            )">

                            Usar dirección

                        </button>

                    </div>

                `).join("")

                : `

                    <div class="cli-vacio">

                        No existen direcciones registradas.

                    </div>

                `

            }

            <h3 class="cli-subtitulo">

                <i class="fa-solid fa-clock-rotate-left"></i>

                Historial de pedidos

            </h3>

            <div class="tabla-contenedor">

                <table class="caja-tabla">

                    <thead>

                        <tr>

                            <th>Pedido</th>

                            <th>Fecha</th>

                            <th>Canal</th>

                            <th>Total</th>

                            <th>Estado</th>

                            <th>Acción</th>

                        </tr>

                    </thead>

                    <tbody>

                        ${cliente.pedidos.map(p => `

                            <tr>

                                <td>

                                    <strong class="caja-codigo">

                                        ${seguroPedido(p.codigo)}

                                    </strong>

                                </td>

                                <td>

                                    ${fechaHoraPedido(
                                        p.fechaRecepcion
                                    )}

                                </td>

                                <td>

                                    ${seguroPedido(p.canal)}

                                </td>

                                <td>

                                    ${monedaPedido(p.total)}

                                </td>

                                <td>

                                    ${estadoHTMLCaja(p.estado)}

                                </td>

                                <td>

                                    <button class="caja-accion"
                                        title="Ver pedido"
                                        onclick="verPedidoDesdeCliente(
                                            ${Number(p.id)}
                                        )">

                                        <i class="fa-solid fa-eye"></i>

                                    </button>

                                </td>

                            </tr>

                        `).join("")}

                    </tbody>

                </table>

            </div>

        </div>

        <div class="cli-modal-footer">

            <button class="cli-secundario"
                onclick="cerrarModalClienteCaja()">

                Cerrar

            </button>

            <button class="cli-boton"
                onclick="nuevoPedidoDesdeCliente(
                    '${cliente.telefono}'
                )">

                <i class="fa-solid fa-cart-plus"></i>

                Nuevo pedido

            </button>

        </div>

        `

    );

}


// =====================================
// CONSULTAR PEDIDO DEL CLIENTE
// =====================================

function verPedidoDesdeCliente(id) {

    cerrarModalClienteCaja();

    mostrarModuloCaja("pedidos");

    verDetallePedidoCaja(id);

}

// =====================================
// NUEVO PEDIDO DESDE CLIENTES
// =====================================

function nuevoPedidoDesdeCliente(
    telefono,
    indiceDireccion = null
) {

    const cliente =
        buscarClientePorTelefono(telefono);

    if (!cliente) return;

    // Evitar mezclar dos pedidos diferentes.

    if (
        typeof carritoNuevoPedido !== "undefined" &&
        carritoNuevoPedido.length > 0
    ) {

        const continuar = confirm(

            "Existe un pedido sin registrar. " +
            "¿Deseas descartarlo y comenzar uno nuevo?"

        );

        if (!continuar) return;

        carritoNuevoPedido = [];

    }

    cerrarModalClienteCaja();

    mostrarModuloCaja("nuevoPedido");

    document.getElementById(
        "npCliente"
    ).value = cliente.nombre;

    document.getElementById(
        "npTelefono"
    ).value = formatoTelefonoCliente(
        cliente.telefono
    );

    const direccion = indiceDireccion !== null

        ? cliente.direcciones[indiceDireccion]

        : null;

    if (direccion) {

        aplicarDireccionClienteCaja(direccion);

    }

    if (typeof sincronizarSelectoresCR === "function") {

        sincronizarSelectoresCR();

    }

    mensajeClienteEncontradoCaja(

        "Cliente encontrado. Datos recuperados.",

        true

    );

}


// =====================================
// APLICAR DIRECCIÓN DE DOMICILIO
// =====================================

function aplicarDireccionClienteCaja(direccion) {

    if (!direccion) return;

    const modalidad = document.getElementById(
        "npModalidad"
    );

    const domicilioActivo =

        [...modalidad.options].some(

            o => o.value === "Domicilio"

        );

    if (!domicilioActivo) {

        mensajeCaja(

            "La modalidad de domicilio no está habilitada.",

            "warning"

        );

        return;

    }

    modalidad.value = "Domicilio";

    cambiarModalidadNuevoPedido();

    document.getElementById(
        "npDireccion"
    ).value = direccion.direccion || "";

    document.getElementById(
        "npReferencia"
    ).value = direccion.referencia || "";

    const zona = zonasNuevoPedido.find(z =>

        String(z.nombre).trim().toLowerCase() ===

        String(direccion.zona || "")
            .trim()
            .toLowerCase()

    );

    document.getElementById(
        "npZona"
    ).value = zona ? String(zona.id) : "";

    if (typeof sincronizarSelectoresCR === "function") {

        sincronizarSelectoresCR();

    }

    actualizarTotalesNuevoPedido();

    if (!zona) {

        mensajeCaja(

            "La zona anterior ya no está disponible. " +
            "Selecciona una zona vigente.",

            "warning"

        );

    }

}

// =====================================
// AUTOCOMPLETADO DE CLIENTES
// =====================================

function mensajeClienteEncontradoCaja(
    mensaje,
    encontrado
) {

    const contenedor = document.getElementById(
        "npMensajeCliente"
    );

    if (!contenedor) return;

    contenedor.textContent = mensaje;

    contenedor.classList.toggle(

        "no-encontrado",

        !encontrado

    );

}

function autocompletarClienteCaja() {

    const telefono = document.getElementById(
        "npTelefono"
    )?.value || "";

    if (!telefonoClienteValido(telefono)) {

        mensajeClienteEncontradoCaja(

            "Ingresa un teléfono válido de ocho dígitos.",

            false

        );

        return;

    }

    const cliente =
        buscarClientePorTelefono(telefono);

    if (!cliente) {

        mensajeClienteEncontradoCaja(

            "Cliente nuevo. Completa sus datos.",

            false

        );

        return;

    }

    document.getElementById(
        "npCliente"
    ).value = cliente.nombre;

    document.getElementById(
        "npTelefono"
    ).value = formatoTelefonoCliente(
        cliente.telefono
    );

    const modalidad = document.getElementById(
        "npModalidad"
    ).value;

    if (
        modalidad === "Domicilio" &&
        cliente.direcciones.length > 0
    ) {

        const usarDireccion = confirm(

            "Cliente encontrado. " +
            "¿Deseas utilizar su última dirección de entrega?"

        );

        if (usarDireccion) {

            aplicarDireccionClienteCaja(

                cliente.direcciones[0]

            );

        }

    }

    mensajeClienteEncontradoCaja(

        "Cliente encontrado: " + cliente.nombre,

        true

    );

}


// =====================================
// SINCRONIZACIÓN
// =====================================

function sincronizarClientesCaja() {

    if (
        typeof moduloCajaActual !== "undefined" &&
        moduloCajaActual === "clientes"
    ) {

        actualizarClientesCaja();

    }

}

window.addEventListener("storage", event => {

    if (
        event.key === "corrales_pedidos" ||
        event.key === null
    ) {

        sincronizarClientesCaja();

    }

});

window.addEventListener(

    "pedidosActualizados",

    sincronizarClientesCaja

);

console.log(

    "Corrales Restaurant: gestión de clientes activa."

);
