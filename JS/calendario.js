
// ==========================================
// CALENDARIO GLOBAL - CORRALES RESTAURANT
// ==========================================

(() => {

    const calendarios = new Map();

    // ======================================
    // PERSONALIZAR CAMPO DE FECHA
    // ======================================

    function crearCalendarioCR(input) {

        if (
            !input.isConnected ||
            calendarios.has(input) ||
            input._flatpickr ||
            input.hasAttribute("data-no-calendario")
        ) {
            return;
        }

        const contenedor = document.createElement("div");

        contenedor.className = "cr-fecha-contenedor";

        input.parentNode.insertBefore(contenedor, input);

        contenedor.appendChild(input);

        const icono = document.createElement("i");

        icono.className =
            "fa-regular fa-calendar-days cr-fecha-icono";

        contenedor.appendChild(icono);

        const fechaInicial = input.value;
        const minimo = input.getAttribute("min");
        const maximo = input.getAttribute("max");

        const calendario = flatpickr(input, {

            locale: "es",

            dateFormat: "Y-m-d",

            altInput: true,

            altFormat: "d/m/Y",

            altInputClass: "cr-fecha-input",

            allowInput: false,

            disableMobile: true,

            monthSelectorType: "static",

            defaultDate: fechaInicial || null,

            minDate: minimo || null,

            maxDate: maximo || null,

            appendTo: input.closest("dialog") || document.body,

            // ==============================
            // CONFIGURACIÓN INICIAL
            // ==============================

            onReady: function(
                selectedDates,
                dateStr,
                instance
            ) {

                instance.altInput.placeholder =
                    "dd/mm/aaaa";

                instance.altInput.disabled =
                    input.disabled;

                const etiqueta =
                    input.labels?.[0]?.textContent ||
                    input.getAttribute("aria-label") ||
                    "Seleccionar fecha";

                instance.altInput.setAttribute(
                    "aria-label",
                    etiqueta.trim()
                );

                // Botones inferiores

                const footer =
                    document.createElement("div");

                footer.className =
                    "cr-calendario-footer";

                const btnLimpiar =
                    document.createElement("button");

                btnLimpiar.type = "button";

                btnLimpiar.className =
                    "cr-calendario-limpiar";

                btnLimpiar.innerHTML = `

                    <i class="fa-solid fa-eraser"></i>
                    Limpiar

                `;

                btnLimpiar.addEventListener(
                    "click",
                    () => {

                        instance.clear(true);

                        instance.close();

                    }
                );

                const btnHoy =
                    document.createElement("button");

                btnHoy.type = "button";

                btnHoy.className =
                    "cr-calendario-hoy";

                btnHoy.innerHTML = `

                    <i class="fa-regular fa-calendar-check"></i>
                    Hoy

                `;

                btnHoy.addEventListener(
                    "click",
                    () => {

                        instance.setDate(
                            new Date(),
                            true
                        );

                        instance.close();

                    }
                );

                footer.append(
                    btnLimpiar,
                    btnHoy
                );

                instance.calendarContainer
                    .appendChild(footer);

            },

            // ==============================
            // ABRIR CALENDARIO
            // ==============================

            onOpen: function(
                selectedDates,
                dateStr,
                instance
            ) {

                calendarios.forEach(otro => {

                    if (otro !== instance) {

                        otro.close();

                    }

                });

                // Sincronizar cambios realizados
                // mediante JavaScript.

                if (input.value !== dateStr) {

                    instance.setDate(
                        input.value || [],
                        false
                    );

                }

            }

        });

        calendarios.set(input, calendario);

    }

    // ======================================
    // DETECTAR CAMPOS DE FECHA
    // ======================================

    function inicializarCalendariosCR(
        raiz = document
    ) {

        if (
            raiz instanceof HTMLInputElement &&
            raiz.type === "date"
        ) {

            crearCalendarioCR(raiz);

        }

        raiz.querySelectorAll?.(
            'input[type="date"]'
        ).forEach(input => {

            crearCalendarioCR(input);

        });

    }

    // ======================================
    // SINCRONIZAR CALENDARIOS
    // ======================================

    function sincronizarCalendariosCR() {

        calendarios.forEach((calendario, input) => {

            if (!input.isConnected) {

                calendario.destroy();

                calendarios.delete(input);

                return;

            }

            calendario.setDate(
                input.value || [],
                false
            );

            calendario.altInput.disabled =
                input.disabled;

        });

    }

    // ======================================
    // DETECTAR MÓDULOS Y FORMULARIOS NUEVOS
    // ======================================

    const observador = new MutationObserver(cambios => {

        calendarios.forEach((calendario, input) => {

            if (!input.isConnected) {

                calendario.destroy();

                calendarios.delete(input);

            }

        });

        cambios.forEach(cambio => {

            if (cambio.type === "childList") {

                cambio.addedNodes.forEach(nodo => {

                    if (
                        nodo.nodeType === 1 &&
                        nodo.isConnected
                    ) {

                        inicializarCalendariosCR(nodo);

                    }

                });

            }

            if (cambio.type === "attributes") {

                const input = cambio.target;

                const calendario =
                    calendarios.get(input);

                if (!calendario) return;

                if (cambio.attributeName === "disabled") {

                    calendario.altInput.disabled =
                        input.disabled;

                }

                if (cambio.attributeName === "min") {

                    calendario.set(
                        "minDate",
                        input.getAttribute("min") || null
                    );

                }

                if (cambio.attributeName === "max") {

                    calendario.set(
                        "maxDate",
                        input.getAttribute("max") || null
                    );

                }

            }

        });

    });

    // ======================================
    // RESTABLECER FORMULARIOS
    // ======================================

    document.addEventListener("reset", () => {

        setTimeout(
            sincronizarCalendariosCR,
            0
        );

    });

    // ======================================
    // FUNCIONES GLOBALES
    // ======================================

    window.inicializarCalendariosCR =
        inicializarCalendariosCR;

    window.sincronizarCalendariosCR =
        sincronizarCalendariosCR;

    // ======================================
    // INICIAR CALENDARIOS
    // ======================================

    function iniciarCalendarios() {

        if (typeof flatpickr === "undefined") {

            console.error(
                "No se pudo cargar la librería Flatpickr."
            );

            return;

        }

        inicializarCalendariosCR();

        observador.observe(document.body, {

            childList: true,

            subtree: true,

            attributes: true,

            attributeFilter: [
                "disabled",
                "min",
                "max"
            ]

        });

        console.log(
            "Corrales Restaurant: calendarios personalizados activos."
        );

    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            iniciarCalendarios
        );

    } else {

        iniciarCalendarios();

    }

})();
