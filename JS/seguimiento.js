
(() => {

    const $ = id => document.getElementById(id);

    const id = new URLSearchParams(

        location.search

    ).get("id");

    const mensajes = {

        Recibido:

            "Tu pedido está pendiente de confirmación por Caja.",

        Confirmado:

            "Caja confirmó tu pedido.",

        "En cocina":

            "Estamos preparando tu pedido.",

        Listo:

            "Tu pedido está listo.",

        "En reparto":

            "Tu pedido va en camino.",

        Entregado:

            "Gracias por tu preferencia.",

        Cancelado:

            "El pedido fue cancelado."

    };

    function renderizarSeguimiento() {

        const pedido = obtenerPedidos().find(

            producto => String(producto.id) === id

        );

        $("copiar").disabled = !pedido;

        if (!pedido) {

            $("estado").textContent =

                "Pedido no encontrado";

            $("mensaje").textContent =

                "El seguimiento de la DEMO solo " +

                "funciona en el mismo navegador.";

            $("codigo").textContent = "";

            $("pasos").innerHTML = "";

            $("detalle").textContent = "";

            document.querySelector(".marca")
                .textContent = "!";

            return;

        }

        document.querySelector(".marca").textContent =

            pedido.estado === "Cancelado" ? "!" : "✓";

        $("estado").textContent =

            pedido.estado === "Recibido"

                ? "¡Recibimos tu pedido!"

                : pedido.estado;

        $("codigo").textContent = pedido.codigo;

        $("mensaje").textContent =

            mensajes[pedido.estado] || pedido.estado;

        const pasos = [

            "Recibido",

            "Confirmado",

            "En cocina",

            "Listo",

            ...(pedido.modalidad === "Domicilio"

                ? ["En reparto"]

                : []),

            "Entregado"

        ];

        if (pedido.estado === "Cancelado") {

            pasos.push("Cancelado");

        }

        $("pasos").replaceChildren(

            ...pasos.map(estado => {

                const elemento = document.createElement("li");

                const historial = (pedido.historial || [])

                    .find(registro => registro.estado === estado);

                elemento.textContent = estado;

                if (historial) {

                    elemento.classList.add("hecho");

                    const fecha = document.createElement("small");

                    fecha.textContent = new Date(

                        historial.fecha

                    ).toLocaleString("es-HN");

                    elemento.append(fecha);

                }

                if (estado === pedido.estado) {

                    elemento.classList.add("actual");

                }

                return elemento;

            })

        );

        $("detalle").textContent =

            pedido.modalidad +

            " · " +

            CRCliente.dinero(pedido.total);

    }

    // COPIAR ENLACE

    $("copiar").onclick = async () => {

        try {

            await navigator.clipboard.writeText(

                location.href

            );

            $("aviso").textContent =

                "Enlace copiado. Funciona en este navegador.";

        } catch {

            $("aviso").textContent =

                "Copia la dirección desde la barra del navegador.";

        }

    };

    // ACTUALIZACIÓN AUTOMÁTICA

    window.addEventListener(

        "storage",

        renderizarSeguimiento

    );

    window.addEventListener(

        "focus",

        renderizarSeguimiento

    );

    setInterval(

        renderizarSeguimiento,

        3000

    );

    renderizarSeguimiento();

})();
