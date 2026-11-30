
// ==========================================
// SELECTORES GLOBALES - CORRALES RESTAURANT
// ==========================================

(() => {

    // Evitar inicializaciones duplicadas.
    if (window.CRSelectoresInicializados) return;

    window.CRSelectoresInicializados = true;

    const registro = new WeakMap();

    const iconos = {
        "recibido": "fa-solid fa-inbox",
        "confirmado": "fa-solid fa-circle-check",
        "en cocina": "fa-solid fa-utensils",
        "listo": "fa-solid fa-bell",
        "en reparto": "fa-solid fa-motorcycle",
        "entregado": "fa-solid fa-box",
        "cancelado": "fa-solid fa-circle-xmark",
        "catálogo": "fa-solid fa-globe",
        "whatsapp": "fa-brands fa-whatsapp",
        "teléfono fijo": "fa-solid fa-phone",
        "celular": "fa-solid fa-mobile-screen",
        "presencial": "fa-solid fa-store",
        "local": "fa-solid fa-utensils",
        "recoger": "fa-solid fa-bag-shopping",
        "domicilio": "fa-solid fa-motorcycle",
        "activo": "fa-solid fa-circle-check",
        "inactivo": "fa-solid fa-ban",
        "disponible": "fa-solid fa-circle-check",
        "agotado": "fa-solid fa-box-open",
        "stock bajo": "fa-solid fa-triangle-exclamation",
        "factura": "fa-solid fa-file-invoice",
        "recibo": "fa-solid fa-receipt",
        "sin comprobante": "fa-solid fa-file-circle-xmark",
        "carnes": "fa-solid fa-drumstick-bite",
        "vegetales": "fa-solid fa-carrot",
        "bebidas": "fa-solid fa-glass-water",
        "lácteos": "fa-solid fa-cheese",
        "desayunos": "fa-solid fa-mug-hot",
        "postres": "fa-solid fa-ice-cream"
    };

    function obtenerIcono(texto) {

        const valor = texto.toLowerCase().trim();

        if (
            valor.startsWith("todos") ||
            valor.startsWith("todas")
        ) {
            return "fa-solid fa-layer-group";
        }

        if (valor.startsWith("seleccione")) {
            return "fa-solid fa-list-ul";
        }

        return iconos[valor] || "fa-solid fa-circle-dot";

    }

    // ======================================
    // CERRAR SELECTORES
    // ======================================

    function cerrarSelectoresCR() {

        document.querySelectorAll(
            ".cr-selector.abierto"
        ).forEach(contenedor => {

            contenedor.classList.remove("abierto");

            contenedor.querySelector(
                ".cr-selector-boton"
            )?.setAttribute("aria-expanded", "false");

        });

    }

    // ======================================
    // ACTUALIZAR SELECTOR
    // ======================================

    function actualizarSelectorCR(select) {

        const datos = registro.get(select);

        if (!datos) return;

        const { boton, opciones } = datos;

        const seleccionada =
            select.options[select.selectedIndex];

        const texto = seleccionada
            ? seleccionada.textContent.trim()
            : "Seleccione una opción";

        boton.querySelector(
            ".cr-selector-texto"
        ).textContent = texto;

        boton.querySelector(
            ".cr-selector-icono"
        ).className =
            "cr-selector-icono " + obtenerIcono(texto);

        boton.disabled = select.disabled;

        boton.setAttribute(
            "aria-label",
            (select.labels?.[0]?.textContent || "") +
            " " + texto
        );

        opciones.replaceChildren();

        Array.from(select.options).forEach((option, indice) => {

            if (option.hidden) return;

            const item = document.createElement("button");

            item.type = "button";

            item.className = "cr-selector-opcion";

            item.disabled = option.disabled ||
                Boolean(option.closest("optgroup")?.disabled);

            item.setAttribute("role", "option");

            const seleccion = indice === select.selectedIndex;

            item.setAttribute(
                "aria-selected",
                String(seleccion)
            );

            if (seleccion) {
                item.classList.add("seleccionada");
            }

            const icono = document.createElement("i");

            icono.className =
                "cr-selector-icono " +
                obtenerIcono(option.textContent);

            const nombre = document.createElement("span");

            nombre.className = "cr-selector-opcion-texto";

            nombre.textContent = option.textContent.trim();

            const check = document.createElement("i");

            check.className =
                "fa-solid fa-check cr-selector-check";

            item.append(icono, nombre, check);

            item.addEventListener("click", () => {

                if (select.disabled || item.disabled) return;

                select.selectedIndex = indice;

                cerrarSelectoresCR();

                select.dispatchEvent(
                    new Event("input", { bubbles: true })
                );

                select.dispatchEvent(
                    new Event("change", { bubbles: true })
                );

                actualizarSelectorCR(select);

                boton.focus();

            });

            opciones.appendChild(item);

        });

    }

    // ======================================
    // CREAR SELECTOR PERSONALIZADO
    // ======================================

    function crearSelectorCR(select) {

    if (
        registro.has(select) ||
        select.classList.contains("cr-select-original") ||
        select.closest(".cr-selector") ||
        select.multiple ||
        select.size > 1 ||
        select.hasAttribute("data-no-personalizar")
    ) {
        return;
    }

        const contenedor = document.createElement("div");

        contenedor.className = "cr-selector";

        const boton = document.createElement("button");

        boton.type = "button";

        boton.className = "cr-selector-boton";

        boton.setAttribute("aria-expanded", "false");

        boton.setAttribute("aria-haspopup", "listbox");

        boton.innerHTML = `

            <span class="cr-selector-contenido">

                <i class="cr-selector-icono"></i>

                <span class="cr-selector-texto"></span>

            </span>

            <i class="fa-solid fa-chevron-down
                      cr-selector-flecha"></i>

        `;

        const opciones = document.createElement("div");

        opciones.className = "cr-selector-opciones";

        opciones.setAttribute("role", "listbox");

        select.parentNode.insertBefore(contenedor, select);

        contenedor.append(select, boton, opciones);

        select.classList.add("cr-select-original");

        select.tabIndex = -1;

        registro.set(select, {
            contenedor,
            boton,
            opciones
        });

        function abrirSelector() {

            cerrarSelectoresCR();

            actualizarSelectorCR(select);

            contenedor.classList.add("abierto");

            boton.setAttribute("aria-expanded", "true");

        }

        boton.addEventListener("click", () => {

            if (select.disabled) return;

            const abierto =
                contenedor.classList.contains("abierto");

            cerrarSelectoresCR();

            if (!abierto) {
                abrirSelector();
            }

        });

        select.addEventListener("change", () => {

            actualizarSelectorCR(select);

        });

        select.addEventListener("invalid", event => {

            event.preventDefault();

            abrirSelector();

            boton.focus();

        });

        boton.addEventListener("keydown", event => {

            if (
                event.key === "ArrowDown" ||
                event.key === "ArrowUp"
            ) {

                event.preventDefault();

                abrirSelector();

                const items = opciones.querySelectorAll(
                    ".cr-selector-opcion:not(:disabled)"
                );

                const destino = event.key === "ArrowUp"
                    ? items[items.length - 1]
                    : items[0];

                destino?.focus();

            }

        });

        opciones.addEventListener("keydown", event => {

            const items = Array.from(
                opciones.querySelectorAll(
                    ".cr-selector-opcion:not(:disabled)"
                )
            );

            if (!items.length) return;

            const indice = items.indexOf(
                document.activeElement
            );

            if (event.key === "ArrowDown") {

                event.preventDefault();

                items[(indice + 1) % items.length].focus();

            }

            if (event.key === "ArrowUp") {

                event.preventDefault();

                items[
                    (indice - 1 + items.length) % items.length
                ].focus();

            }

        });

        actualizarSelectorCR(select);

    }

    // ======================================
    // DETECTAR SELECTORES
    // ======================================

    function inicializarSelectoresCR(raiz = document) {

        if (raiz instanceof HTMLSelectElement) {

            crearSelectorCR(raiz);

        }

        raiz.querySelectorAll?.("select").forEach(select => {

            crearSelectorCR(select);

        });

    }

    function sincronizarSelectoresCR() {

        document.querySelectorAll(
            "select.cr-select-original"
        ).forEach(select => {

            actualizarSelectorCR(select);

        });

    }

    // ======================================
    // OBSERVAR CONTENIDO DINÁMICO
    // ======================================

    const observador = new MutationObserver(cambios => {

        const pendientes = new Set();

        cambios.forEach(cambio => {

            if (cambio.type === "childList") {

                cambio.addedNodes.forEach(nodo => {

                    if (nodo.nodeType === 1 && nodo.isConnected) {

                        inicializarSelectoresCR(nodo);

                    }

                });

            }

            const elemento = cambio.target.nodeType === 1
                ? cambio.target
                : cambio.target.parentElement;

            const select = elemento?.closest("select");

            if (select && registro.has(select)) {

                pendientes.add(select);

            }

        });

        pendientes.forEach(select => {

            actualizarSelectorCR(select);

        });

    });

    // ======================================
    // EVENTOS GLOBALES
    // ======================================

    document.addEventListener("click", event => {

        if (!event.target.closest(".cr-selector")) {

            cerrarSelectoresCR();

        }

    });

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            const abierto = document.querySelector(
                ".cr-selector.abierto"
            );

            if (abierto) {

                event.preventDefault();

                cerrarSelectoresCR();

                abierto.querySelector(
                    ".cr-selector-boton"
                )?.focus();

            }

        }

    });

    document.addEventListener("reset", () => {

        setTimeout(sincronizarSelectoresCR, 0);

    });

    // ======================================
    // INICIALIZACIÓN
    // ======================================

    function iniciar() {

        inicializarSelectoresCR();

        observador.observe(document.body, {

            childList: true,
            subtree: true,
            characterData: true,
            attributes: true,

            attributeFilter: [
                "disabled",
                "selected",
                "hidden",
                "label",
                "value"
            ]

        });

        console.log(
            "Corrales Restaurant: selectores personalizados activos."
        );

    }

    window.inicializarSelectoresCR =
        inicializarSelectoresCR;

    window.sincronizarSelectoresCR =
        sincronizarSelectoresCR;

    if (document.readyState === "loading") {

        document.addEventListener("DOMContentLoaded", iniciar);

    } else {

        iniciar();

    }

})();
