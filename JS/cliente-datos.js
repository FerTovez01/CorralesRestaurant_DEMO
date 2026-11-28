
window.CRCliente = (() => {

    const clave = "corrales_carrito_cliente";

    function carrito() {

        try {

            const datos = JSON.parse(
                localStorage.getItem(clave) || "[]"
            );

            return Array.isArray(datos) ? datos : [];

        } catch {

            return [];

        }

    }

    function guardar(datos) {

        localStorage.setItem(
            clave,
            JSON.stringify(datos)
        );

    }

    function dinero(numero) {

        return "L " + Number(numero || 0).toFixed(2);

    }

    function seguro(texto) {

        return String(texto ?? "")
            .replace(/[&<>"']/g, caracter => ({

                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"

            }[caracter]));

    }

    function foto(ruta) {

        return ruta || "image/logo.png";

    }

    function subtotal(productos) {

        return productos.reduce(

            (total, producto) => total +
                Number(producto.precio) *
                Number(producto.cantidad),

            0

        );

    }

    function validar(productos) {

        if (!productos.length) {

            throw new Error(
                "Tu carrito está vacío."
            );

        }

        const menu = obtenerMenuDigital();

        const menuCaja = obtenerMenuPedidos();

        for (const producto of productos) {

            const item = menu.find(p =>
                Number(p.id) === Number(producto.id)
            );

            const itemCaja = menuCaja.find(p =>
                Number(p.id) === Number(producto.id)
            );

            if (!item || item.disponible === false) {

                throw new Error(
                    producto.nombre + " no está disponible."
                );

            }

            if (
                !itemCaja ||
                itemCaja.disponible === false ||
                itemCaja.nombre !== item.nombre ||
                Number(itemCaja.precio) !== Number(item.precio)
            ) {

                throw new Error(
                    "El menú de Caja no coincide con el catálogo: " +
                    producto.nombre
                );

            }

            if (Number(item.precio) !== Number(producto.precio)) {

                throw new Error(
                    "El precio cambió. Agrega nuevamente el producto."
                );

            }

            if (
                !Number.isInteger(Number(producto.cantidad)) ||
                Number(producto.cantidad) < 1 ||
                Number(producto.cantidad) > 99
            ) {

                throw new Error("Cantidad inválida.");

            }

        }

        if (obtenerConfiguracion().catalogo.activo === false) {

            throw new Error(
                "El catálogo no recibe pedidos."
            );

        }

        return true;

    }

    return {

        carrito,
        guardar,
        dinero,
        seguro,
        foto,
        subtotal,
        validar

    };

})();

console.log("CRCliente cargado correctamente");
