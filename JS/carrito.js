
(() => {

    const C = window.CRCliente;

    const $ = id => document.getElementById(id);

    function renderizarCarrito() {

        const productos = C.carrito();

        $("lineas").innerHTML = productos.length

            ? productos.map((producto, indice) => `

                <article class="linea">

                    <img
                        src="${C.foto(producto.foto)}"
                        alt="${C.seguro(producto.nombre)}"
                        onerror="this.onerror=null;this.src='image/logo.png'">

                    <div class="info">

                        <strong>
                            ${C.seguro(producto.nombre)}
                        </strong>

                        <p>
                            ${C.dinero(producto.precio)}
                        </p>

                        <small>
                            ${C.seguro(producto.observaciones)}
                        </small>

                    </div>

                    <button class="secundario"
                        data-i="${indice}"
                        data-d="-1">

                        −

                    </button>

                    <strong>
                        ${Number(producto.cantidad)}
                    </strong>

                    <button class="secundario"
                        data-i="${indice}"
                        data-d="1">

                        +

                    </button>

                    <button
                        data-i="${indice}"
                        data-d="0">

                        Eliminar

                    </button>

                </article>

            `).join("")

            : "<p>Tu carrito está vacío.</p>";

        $("subtotal").textContent = C.dinero(

            C.subtotal(productos)

        );

        $("continuar").disabled = !productos.length;

    }

    $("lineas").onclick = evento => {

        const boton = evento.target.closest(

            "button[data-i]"

        );

        if (!boton) return;

        const productos = C.carrito();

        const indice = Number(boton.dataset.i);

        const cambio = Number(boton.dataset.d);

        if (!productos[indice]) return;

        if (cambio === 0) {

            productos.splice(indice, 1);

        } else {

            productos[indice].cantidad = Math.max(

                1,

                Math.min(

                    99,

                    Number(productos[indice].cantidad) +
                    cambio

                )

            );

        }

        C.guardar(productos);

        $("error").textContent = "";

        renderizarCarrito();

    };

    $("continuar").onclick = () => {

        try {

            C.validar(C.carrito());

            location.href = "confirmacion.html";

        } catch (error) {

            $("error").textContent = error.message;

        }

    };

    window.addEventListener(

        "storage",

        renderizarCarrito

    );

    renderizarCarrito();

})();
