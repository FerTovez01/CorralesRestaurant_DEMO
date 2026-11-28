
// ============================================
// CORRALES RESTAURANT
// DATOS COMPARTIDOS DE CLIENTES
// ============================================

// NORMALIZAR TELÉFONO

function normalizarTelefonoCliente(telefono) {

    let numero = String(telefono || "")
        .replace(/\D/g, "");

    if (
        numero.length === 11 &&
        numero.startsWith("504")
    ) {

        numero = numero.substring(3);

    }

    return numero;

}

// VALIDAR TELÉFONO HONDUREÑO

function telefonoClienteValido(telefono) {

    return /^\d{8}$/.test(
        normalizarTelefonoCliente(telefono)
    );

}

// FORMATEAR TELÉFONO

function formatoTelefonoCliente(telefono) {

    const numero = normalizarTelefonoCliente(telefono);

    if (numero.length !== 8) {

        return numero;

    }

    return numero.substring(0, 4) +
        "-" +
        numero.substring(4);

}

// OBTENER INICIALES

function inicialesCliente(nombre) {

    return String(nombre || "Cliente")
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(palabra => palabra.charAt(0).toUpperCase())
        .join("");

}

// ============================================
// OBTENER CLIENTES DESDE LOS PEDIDOS
// ============================================

function obtenerClientes() {

    const pedidos = obtenerPedidos()
        .filter(pedido =>
            telefonoClienteValido(pedido.telefono)
        )
        .sort((a, b) =>
            new Date(a.fechaRecepcion) -
            new Date(b.fechaRecepcion)
        );

    const clientes = new Map();

    pedidos.forEach(pedido => {

        const telefono = normalizarTelefonoCliente(
            pedido.telefono
        );

        // CREAR PERFIL DEL CLIENTE

        if (!clientes.has(telefono)) {

            clientes.set(telefono, {

                id: telefono,

                nombre: "Cliente",

                telefono: telefono,

                primerPedido: pedido.fechaRecepcion,

                ultimoPedido: pedido.fechaRecepcion,

                pedidos: [],

                direcciones: [],

                totalPedidos: 0,

                entregados: 0,

                cancelados: 0,

                totalHistorico: 0,

                recurrente: false

            });

        }

        const cliente = clientes.get(telefono);

        // ACTUALIZAR NOMBRE

        const nombre = String(
            pedido.cliente || ""
        ).trim();

        if (
            nombre &&
            nombre.toLowerCase() !== "consumidor final"
        ) {

            cliente.nombre = nombre;

        }

        // ACTUALIZAR HISTORIAL

        cliente.pedidos.push(pedido);

        cliente.totalPedidos++;

        cliente.ultimoPedido = pedido.fechaRecepcion;

        // PEDIDOS ENTREGADOS

        if (pedido.estado === "Entregado") {

            cliente.entregados++;

            cliente.totalHistorico += Number(
                pedido.total || 0
            );

        }

        // PEDIDOS CANCELADOS

        if (pedido.estado === "Cancelado") {

            cliente.cancelados++;

        }

        // GUARDAR DIRECCIONES DE ENTREGA

        if (

            pedido.modalidad === "Domicilio" &&

            pedido.direccion &&

            pedido.estado !== "Cancelado"

        ) {

            const direccion = {

                direccion: pedido.direccion,

                referencia: pedido.referencia || "",

                zona: pedido.zona || "",

                fecha: pedido.fechaRecepcion

            };

            const claveDireccion = datos => [

                datos.direccion,

                datos.referencia,

                datos.zona

            ].map(valor =>

                String(valor || "")
                    .trim()
                    .toLowerCase()

            ).join("|");

            const indice = cliente.direcciones.findIndex(
                item =>
                    claveDireccion(item) ===
                    claveDireccion(direccion)
            );

            if (indice === -1) {

                cliente.direcciones.push(direccion);

            } else {

                cliente.direcciones[indice] = direccion;

            }

        }

    });

    // ORGANIZAR CLIENTES

    return Array.from(clientes.values())
        .map(cliente => {

            cliente.recurrente =

                cliente.totalPedidos -
                cliente.cancelados > 1;

            cliente.totalHistorico = Number(

                cliente.totalHistorico.toFixed(2)

            );

            cliente.pedidos.sort((a, b) =>

                new Date(b.fechaRecepcion) -
                new Date(a.fechaRecepcion)

            );

            cliente.direcciones.sort((a, b) =>

                new Date(b.fecha) -
                new Date(a.fecha)

            );

            return cliente;

        })
        .sort((a, b) =>

            new Date(b.ultimoPedido) -
            new Date(a.ultimoPedido)

        );

}

// ============================================
// BUSCAR CLIENTE POR TELÉFONO
// ============================================

function buscarClientePorTelefono(telefono) {

    const numero = normalizarTelefonoCliente(
        telefono
    );

    if (!telefonoClienteValido(numero)) {

        return null;

    }

    return obtenerClientes().find(cliente =>

        cliente.telefono === numero

    ) || null;

}

// ============================================
// BUSCAR CLIENTES POR NOMBRE O TELÉFONO
// ============================================

function buscarClientes(texto = "") {

    const consulta = String(texto)
        .trim()
        .toLowerCase();

    const numero = normalizarTelefonoCliente(texto);

    const clientes = obtenerClientes();

    if (!consulta) {

        return clientes;

    }

    return clientes.filter(cliente =>

        cliente.nombre
            .toLowerCase()
            .includes(consulta)

        ||

        (
            numero.length > 0 &&
            cliente.telefono.includes(numero)
        )

    );

}

console.log("clientes-datos.js cargado correctamente");
