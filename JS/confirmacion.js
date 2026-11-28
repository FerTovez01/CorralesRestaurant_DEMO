
(() => {

    const C = CRCliente;

    const $ = id => document.getElementById(id);

    const modalidades = obtenerModalidadesActivas();

    const zonas = obtenerZonasActivas();

    const nombres = {

        Local: "En el restaurante",

        Recoger: "Para recoger",

        Domicilio: "A domicilio"

    };

    // MODALIDADES DISPONIBLES

    $("modalidades").innerHTML = modalidades.map(

        (modalidad, indice) => `

            <label>

                <input
                    type="radio"
                    name="modalidad"
                    value="${C.seguro(modalidad)}"
                    ${indice === 0 ? "checked" : ""}>

                ${C.seguro(
                    nombres[modalidad] || modalidad
                )}

            </label>

        `

    ).join("");

    // ZONAS DE ENTREGA

    $("zona").innerHTML =

        '<option value="">Selecciona una zona</option>' +

        zonas.map(zona => `

            <option value="${Number(zona.id)}">

                ${C.seguro(zona.nombre)}

                · ${C.dinero(zona.tarifa)}

            </option>

        `).join("");

    function modalidadSeleccionada() {

        return document.querySelector(

            'input[name="modalidad"]:checked'

        )?.value;

    }

    function zonaSeleccionada() {

        return obtenerZonasActivas().find(zona =>

            String(zona.id) === $("zona").value

        );

    }

    // ACTUALIZAR FORMULARIO Y TOTALES

    function renderizarConfirmacion() {

        const modalidad = modalidadSeleccionada();

        const productos = C.carrito();

        const envio = modalidad === "Domicilio"

            ? Number(zonaSeleccionada()?.tarifa || 0)

            : 0;

        $("local").hidden = modalidad !== "Local";

        $("domicilio").hidden =

            modalidad !== "Domicilio";

        $("mesa").required = modalidad === "Local";

        for (const id of [

            "zona",
            "direccion",
            "referencia",
            "telefono"

        ]) {

            $(id).required = modalidad === "Domicilio";

        }

        $("resumen").innerHTML = productos.map(

            producto => `

                <p>

                    ${Number(producto.cantidad)} ×

                    ${C.seguro(producto.nombre)}

                    —

                    ${C.dinero(

                        producto.precio *
                        producto.cantidad

                    )}

                </p>

            `

        ).join("");

        $("subtotal").textContent = C.dinero(

            C.subtotal(productos)

        );

        $("envio").textContent = C.dinero(envio);

        $("total").textContent = C.dinero(

            C.subtotal(productos) + envio

        );

        $("enviar").disabled =

            !productos.length || !modalidad;

    }

    $("modalidades").onchange = renderizarConfirmacion;

    $("zona").onchange = renderizarConfirmacion;

    // REGISTRAR PEDIDO

    $("formPedido").onsubmit = evento => {

        evento.preventDefault();

        $("error").textContent = "";

        $("enviar").disabled = true;

        try {

            const productos = C.carrito();

            const modalidad = modalidadSeleccionada();

            const zona = zonaSeleccionada();

            const valor = id => $(id).value.trim();

            C.validar(productos);

            if (

                !obtenerModalidadesActivas()
                    .includes(modalidad)

            ) {

                throw new Error(

                    "Modalidad no disponible."

                );

            }

            if (!valor("nombre")) {

                throw new Error(

                    "Ingresa tu nombre."

                );

            }

            if (

                modalidad === "Local" &&

                !valor("mesa")

            ) {

                throw new Error(

                    "Ingresa el número de mesa."

                );

            }

            if (

                modalidad === "Domicilio" &&

                !zona

            ) {

                throw new Error(

                    "Selecciona una zona válida."

                );

            }

            const telefono = valor("telefono")

                .replace(/\D/g, "")

                .replace(/^504(?=\d{8}$)/, "");

            if (

                (telefono || modalidad === "Domicilio") &&

                !/^\d{8}$/.test(telefono)

            ) {

                throw new Error(

                    "Ingresa un teléfono hondureño válido."

                );

            }

            if (

                modalidad === "Domicilio" &&

                (!valor("direccion") || !valor("referencia"))

            ) {

                throw new Error(

                    "Completa la dirección y la referencia."

                );

            }

            const pedido = registrarPedido({

                cliente: valor("nombre"),

                telefono: telefono,

                canal: "Catálogo",

                modalidad: modalidad,

                mesa: modalidad === "Local"

                    ? valor("mesa")

                    : "",

                direccion: modalidad === "Domicilio"

                    ? valor("direccion")

                    : "",

                referencia: modalidad === "Domicilio"

                    ? valor("referencia")

                    : "",

                zona: modalidad === "Domicilio"

                    ? zona.nombre

                    : "",

                envio: modalidad === "Domicilio"

                    ? Number(zona.tarifa)

                    : 0,

                observaciones: valor("observaciones"),

                responsable: "Cliente",

                platos: productos.map(producto => ({

                    id: Number(producto.id),

                    cantidad: Number(producto.cantidad),

                    observaciones:

                        producto.observaciones || ""

                }))

            });

            if (!pedido?.id) {

                throw new Error(

                    "No se pudo verificar el registro del pedido."

                );

            }

            // LIMPIAR CARRITO

            C.guardar([]);

            // ABRIR SEGUIMIENTO

            location.href =

                "seguimiento.html?id=" +

                encodeURIComponent(pedido.id);

        } catch (error) {

            $("error").textContent = error.message;

            $("enviar").disabled = false;

        }

    };

    renderizarConfirmacion();

})();
