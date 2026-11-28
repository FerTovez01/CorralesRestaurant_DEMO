
// ==========================================
// CORRALES RESTAURANT
// LÓGICA COMPARTIDA DE PEDIDOS
// ==========================================

const CLAVE_PEDIDOS = "corrales_pedidos";

const ESTADOS_PEDIDOS = [
    "Recibido",
    "Confirmado",
    "En cocina",
    "Listo",
    "En reparto",
    "Entregado",
    "Cancelado"
];

const CANALES_PEDIDOS = [
    "Catálogo",
    "WhatsApp",
    "Teléfono fijo",
    "Celular",
    "Presencial"
];

const MODALIDADES_PEDIDOS = [
    "Local",
    "Recoger",
    "Domicilio"
];

// ==========================================
// ALMACENAMIENTO
// ==========================================

function obtenerPedidos() {

    return JSON.parse(
        localStorage.getItem(CLAVE_PEDIDOS) || "[]"
    );

}

function guardarPedidos(lista) {

    localStorage.setItem(
        CLAVE_PEDIDOS,
        JSON.stringify(lista)
    );

    window.dispatchEvent(
        new Event("pedidosActualizados")
    );

}

function codigoPedido(id) {

    return "PED-" + String(id).padStart(4, "0");

}

function monedaPedido(valor) {

    return "L " + Number(valor).toLocaleString("es-HN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

}

function seguroPedido(valor) {

    return String(valor ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

}

function fechaHoraPedido(fecha) {

    return new Date(fecha).toLocaleString("es-HN", {
        dateStyle: "short",
        timeStyle: "short"
    });

}

function fechaLocalPedido(fecha) {

    const f = new Date(fecha);

    return [
        f.getFullYear(),
        String(f.getMonth() + 1).padStart(2, "0"),
        String(f.getDate()).padStart(2, "0")
    ].join("-");

}

// ==========================================
// MENÚ DISPONIBLE
// ==========================================
function obtenerMenuPedidos() {

    const menu = obtenerMenuDigital();

    const disponibilidad = JSON.parse(
        localStorage.getItem("corrales_disponibilidad") || "{}"
    );

    return menu
        .filter(producto => producto.activo !== false)
        .map(producto => ({

            ...producto,

            id: Number(producto.id),

            precio: Number(producto.precio),

            disponible:
                producto.disponible !== false &&
                disponibilidad[String(producto.id)] !== false,

            version: producto.version || 1,

            ingredientes: producto.ingredientes || []

        }));

}

// ==========================================
// REGISTRAR PEDIDO
// ==========================================

function registrarPedido(datos) {

    const lista = obtenerPedidos();

    if (!CANALES_PEDIDOS.includes(datos.canal)) {

        throw new Error("Canal de origen inválido.");

    }

    if (!MODALIDADES_PEDIDOS.includes(datos.modalidad)) {

        throw new Error("Modalidad inválida.");

    }

    if (!Array.isArray(datos.platos) ||
        datos.platos.length === 0) {

        throw new Error("Agregue al menos un plato.");

    }

    if (datos.modalidad === "Domicilio") {

        if (
            !String(datos.telefono || "").trim() ||
            !String(datos.direccion || "").trim() ||
            !String(datos.referencia || "").trim()
        ) {

            throw new Error(
                "Complete los datos de entrega a domicilio."
            );

        }

    }

    const menu = obtenerMenuPedidos();

    const platos = datos.platos.map(p => {

        const plato = menu.find(
            m => m.id === Number(p.id)
        );

        const cantidad = Number(p.cantidad);

        if (!plato || !plato.disponible) {

            throw new Error(
                "Uno de los platos no está disponible."
            );

        }

        if (!Number.isInteger(cantidad) || cantidad <= 0) {

            throw new Error("Cantidad inválida.");

        }

        return {

            id: plato.id,
            nombre: plato.nombre,
            cantidad,
            precio: plato.precio,
            subtotal: cantidad * plato.precio,
            versionReceta: plato.version,

            ingredientes: JSON.parse(
                JSON.stringify(plato.ingredientes || [])
            ),

            observaciones: String(
                p.observaciones || ""
            ).trim()

        };

    });

    const subtotal = platos.reduce(
        (total, p) => total + p.subtotal,
        0
    );

    const envio = datos.modalidad === "Domicilio"
        ? Number(datos.envio || 0)
        : 0;

    if (!Number.isFinite(envio) || envio < 0) {

        throw new Error("Costo de envío inválido.");

    }

    const id = Math.max(
        0,
        ...lista.map(p => p.id)
    ) + 1;

    const fecha = new Date().toISOString();

    const pedido = {

        id,

        codigo: codigoPedido(id),

        cliente: String(
            datos.cliente || "Consumidor final"
        ).trim(),

        telefono: String(datos.telefono || "").trim(),

        canal: datos.canal,

        modalidad: datos.modalidad,

        mesa: String(datos.mesa || "").trim(),

        direccion: String(datos.direccion || "").trim(),

        referencia: String(datos.referencia || "").trim(),

        zona: String(datos.zona || "").trim(),

        platos,

        observaciones: String(
            datos.observaciones || ""
        ).trim(),

        subtotal,

        envio,

        total: subtotal + envio,

        estado: "Recibido",

        fechaRecepcion: fecha,

        fechaConfirmacion: null,

        fechaPreparacion: null,

        fechaListo: null,

        fechaReparto: null,

        fechaEntrega: null,

        fechaCancelacion: null,

        cobrado: false,

        referenciaPOS: "",

        motivoCancelacion: "",

        historial: [

            {
                estado: "Recibido",
                fecha,
                responsable: datos.responsable || "Sistema"
            }

        ]

    };

    lista.push(pedido);

    guardarPedidos(lista);

    return pedido;

}

// ==========================================
// TRANSICIONES PERMITIDAS
// ==========================================

function obtenerTransicionesPedido(pedido) {

    const transiciones = {

        "Recibido": [
            "Confirmado",
            "Cancelado"
        ],

        "Confirmado": [
            "En cocina",
            "Listo",
            "Cancelado"
        ],

        "En cocina": [
            "Listo"
        ],

        "Listo": pedido.modalidad === "Domicilio"
            ? ["En reparto"]
            : ["Entregado"],

        "En reparto": [
            "Entregado"
        ],

        "Entregado": [],

        "Cancelado": []

    };

    return transiciones[pedido.estado] || [];

}

// ==========================================
// CAMBIAR ESTADO
// ==========================================

function cambiarEstadoPedido(
    id,
    nuevoEstado,
    responsable,
    motivo = ""
) {

    const lista = obtenerPedidos();

    const pedido = lista.find(
        p => p.id === Number(id)
    );

    if (!pedido) {

        throw new Error("El pedido no existe.");

    }

    if (!obtenerTransicionesPedido(pedido)
        .includes(nuevoEstado)) {

        throw new Error(
            "No se permite ese cambio de estado."
        );

    }

    const permisos = {

        "Caja": [
            "Confirmado",
            "Cancelado",
            "En reparto",
            "Entregado"
        ],

        "Cocina": [
            "En cocina",
            "Listo"
        ]

    };

    if (!permisos[responsable]?.includes(nuevoEstado)) {

        throw new Error(
            "La sesión no permite esta operación."
        );

    }

    if (nuevoEstado === "Cancelado" &&
        !String(motivo).trim()) {

        throw new Error(
            "Indique el motivo de cancelación."
        );

    }

    const fecha = new Date().toISOString();

    const camposFecha = {

        "Confirmado": "fechaConfirmacion",
        "En cocina": "fechaPreparacion",
        "Listo": "fechaListo",
        "En reparto": "fechaReparto",
        "Entregado": "fechaEntrega",
        "Cancelado": "fechaCancelacion"

    };

    pedido.estado = nuevoEstado;

    pedido[camposFecha[nuevoEstado]] = fecha;

    if (nuevoEstado === "Cancelado") {

        pedido.motivoCancelacion = motivo;

    }

    pedido.historial.push({

        estado: nuevoEstado,
        fecha,
        responsable,
        motivo

    });

    guardarPedidos(lista);

    return pedido;

}

// ==========================================
// REFERENCIA DE COBRO POS
// ==========================================

function registrarCobroPedido(id, referencia) {

    const lista = obtenerPedidos();

    const pedido = lista.find(
        p => p.id === Number(id)
    );

    if (!pedido || pedido.estado === "Cancelado") {

        throw new Error("Pedido no válido para cobro.");

    }

    if (pedido.cobrado) {

        throw new Error("El pedido ya está cobrado.");

    }

    if (!String(referencia).trim()) {

        throw new Error("Ingrese la referencia del POS.");

    }

    pedido.cobrado = true;

    pedido.referenciaPOS = String(referencia).trim();

    pedido.fechaCobro = new Date().toISOString();

    guardarPedidos(lista);

    return pedido;

}

// ==========================================
// CONSUMO TEÓRICO DE INSUMOS
// ==========================================

function obtenerConsumoTeoricoPedidos(
    desde = "",
    hasta = ""
) {

    const consumo = {};

    const entregados = obtenerPedidos().filter(p => {

        if (p.estado !== "Entregado") return false;

        const fecha = fechaLocalPedido(p.fechaEntrega);

        return (!desde || fecha >= desde) &&
               (!hasta || fecha <= hasta);

    });

    entregados.forEach(pedido => {

        pedido.platos.forEach(plato => {

            plato.ingredientes.forEach(i => {

                if (!consumo[i.insumoId]) {

                    consumo[i.insumoId] = {

                        insumoId: i.insumoId,
                        nombre: i.nombre,
                        unidad: i.unidad,
                        cantidad: 0

                    };

                }

                consumo[i.insumoId].cantidad +=
                    Number(i.cantidad) * plato.cantidad;

            });

        });

    });

    return Object.values(consumo);

}

// ==========================================
// MENSAJE PARA REPARTO
// ==========================================

function generarMensajeReparto(id) {

    const pedido = obtenerPedidos().find(
        p => p.id === Number(id)
    );

    if (!pedido ||
        pedido.modalidad !== "Domicilio") {

        throw new Error(
            "El pedido no corresponde a domicilio."
        );

    }

    return [

        "CORRALES RESTAURANT",
        "Servicio de reparto",
        "",
        "Pedido: " + pedido.codigo,
        "Cliente: " + pedido.cliente,
        "Teléfono: " + pedido.telefono,
        "Dirección: " + pedido.direccion,
        "Referencia: " + pedido.referencia,
        "Zona: " + pedido.zona,
        "Monto a cobrar: " +
            monedaPedido(pedido.cobrado ? 0 : pedido.total)

    ].join("\n");

}
