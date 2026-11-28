
// =====================================
// KITCHEN DISPLAY SYSTEM
// CORRALES RESTAURANT
// =====================================

let filtroKDS = "Todos";

let sonidoKDS = false;

let contextoAudioKDS = null;

let pedidosConocidosKDS = new Set();

let primeraCargaKDS = true;

let temporizadorAvisoKDS = null;

let firmaPedidosKDS = "";

const ESTADOS_KDS = [

    "Confirmado",
    "En cocina",
    "Listo"

];

// Tiempo de advertencia de la DEMO.

const MINUTOS_DEMORA_KDS = 20;


function fechaLocalKDS(fecha = new Date()) {

    const anio = fecha.getFullYear();

    const mes = String(
        fecha.getMonth() + 1
    ).padStart(2, "0");

    const dia = String(
        fecha.getDate()
    ).padStart(2, "0");

    return `${anio}-${mes}-${dia}`;

}


function esHoyKDS(valor) {

    if (!valor) return false;

    const fecha = new Date(valor);

    if (Number.isNaN(fecha.getTime())) {

        return false;

    }

    return fechaLocalKDS(fecha) === fechaLocalKDS();

}


function obtenerPedidosKDS() {

    return obtenerPedidos()

        .filter(p =>

            ESTADOS_KDS.includes(p.estado) &&

            (
                p.estado !== "Listo" ||
                esHoyKDS(p.fechaListo)
            )

        )

        .sort((a, b) =>

            new Date(
                a.fechaConfirmacion || a.fechaRecepcion
            ) -

            new Date(
                b.fechaConfirmacion || b.fechaRecepcion
            )

        );

}


function clasePedidoKDS(estado) {

    const clases = {

        "Confirmado": "pendiente",

        "En cocina": "preparando",

        "Listo": "listo"

    };

    return clases[estado] || "pendiente";

}


function nombreEstadoKDS(estado) {

    const nombres = {

        "Confirmado": "Por preparar",

        "En cocina": "Preparando",

        "Listo": "Listo"

    };

    return nombres[estado] || estado;

}

function actualizarRelojKDS() {

    const ahora = new Date();

    document.getElementById(
        "kdsHora"
    ).textContent = ahora.toLocaleTimeString(

        "es-HN",

        {
            hour12: false,
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit"
        }

    );

    document.getElementById(
        "kdsFecha"
    ).textContent = ahora.toLocaleDateString(

        "es-HN",

        {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }

    );

}


function segundosPedidoKDS(pedido) {

    const inicio =

        pedido.fechaConfirmacion ||
        pedido.fechaRecepcion;

    if (!inicio) return 0;

    const fechaInicio = new Date(inicio).getTime();

    const fechaFinal =

        pedido.estado === "Listo" &&
        pedido.fechaListo

            ? new Date(pedido.fechaListo).getTime()

            : Date.now();

    const segundos = Math.floor(

        (fechaFinal - fechaInicio) / 1000

    );

    return Number.isFinite(segundos)

        ? Math.max(0, segundos)

        : 0;

}


function formatoTiempoKDS(segundos) {

    const horas = Math.floor(segundos / 3600);

    const minutos = Math.floor(

        (segundos % 3600) / 60

    );

    const restantes = segundos % 60;

    const tiempo =

        String(minutos).padStart(2, "0") +

        ":" +

        String(restantes).padStart(2, "0");

    return horas > 0

        ? String(horas).padStart(2, "0") + ":" + tiempo

        : tiempo;

}


function actualizarTemporizadoresKDS() {

    const pedidos = obtenerPedidosKDS();

    pedidos.forEach(p => {

        const temporizador = document.getElementById(

            "kdsTiempo" + p.id

        );

        const tarjeta = document.getElementById(

            "kdsPedido" + p.id

        );

        const segundos = segundosPedidoKDS(p);

        if (temporizador) {

            temporizador.textContent =

                formatoTiempoKDS(segundos);

        }

        if (tarjeta) {

            tarjeta.classList.toggle(

                "demora",

                p.estado !== "Listo" &&

                segundos >= MINUTOS_DEMORA_KDS * 60

            );

        }

    });

}

function actualizarIndicadoresKDS() {

    const pedidos = obtenerPedidos();

    const pendientes = pedidos.filter(p =>

        p.estado === "Confirmado"

    ).length;

    const preparando = pedidos.filter(p =>

        p.estado === "En cocina"

    ).length;

    const listosHoy = pedidos.filter(p =>

        esHoyKDS(p.fechaListo) &&

        ["Listo", "En reparto", "Entregado"]

            .includes(p.estado)

    );

    const tiempos = listosHoy

        .filter(p =>

            p.fechaConfirmacion &&
            p.fechaListo

        )

        .map(p =>

            (
                new Date(p.fechaListo) -

                new Date(p.fechaConfirmacion)
            ) / 60000

        )

        .filter(t => Number.isFinite(t) && t >= 0);

    const promedio = tiempos.length

        ? tiempos.reduce((total, t) => total + t, 0)

            / tiempos.length

        : 0;

    document.getElementById(
        "kdsPendientes"
    ).textContent = pendientes;

    document.getElementById(
        "kdsPreparando"
    ).textContent = preparando;

    document.getElementById(
        "kdsListos"
    ).textContent = listosHoy.length;

    document.getElementById(
        "kdsPromedio"
    ).textContent = promedio.toFixed(1) + " min";

}

function modalidadHTMLKDS(pedido) {

    const iconos = {

        "Local": "fa-utensils",

        "Recoger": "fa-bag-shopping",

        "Domicilio": "fa-motorcycle"

    };

    const texto =

        pedido.modalidad === "Local" && pedido.mesa

            ? "Mesa " + pedido.mesa

            : pedido.modalidad;

    return `

        <span class="kds-modalidad">

            <i class="fa-solid ${iconos[pedido.modalidad] || "fa-receipt"}"></i>

            ${seguroPedido(texto)}

        </span>

    `;

}


function observacionHTMLKDS(observacion) {

    if (!observacion || !String(observacion).trim()) {

        return "";

    }

    return `

        <div class="kds-observacion">

            <i class="fa-solid fa-triangle-exclamation"></i>

            <span>

                ${seguroPedido(observacion)}

            </span>

        </div>

    `;

}


function botonPedidoKDS(pedido) {

    if (pedido.estado === "Confirmado") {

        return `

            <button class="kds-accion iniciar"

                onclick="cambiarEstadoKDS(${Number(pedido.id)}, 'En cocina')">

                <i class="fa-solid fa-fire-burner"></i>

                Iniciar preparación

            </button>

        `;

    }

    if (pedido.estado === "En cocina") {

        return `

            <button class="kds-accion terminar"

                onclick="cambiarEstadoKDS(${Number(pedido.id)}, 'Listo')">

                <i class="fa-solid fa-check-double"></i>

                Marcar listo

            </button>

        `;

    }

    return `

        <div class="kds-pedido-listo">

            <i class="fa-solid fa-circle-check"></i>

            Pedido listo

        </div>

    `;

}


function tarjetaPedidoKDS(pedido) {

    const segundos = segundosPedidoKDS(pedido);

    const demora =

        pedido.estado !== "Listo" &&

        segundos >= MINUTOS_DEMORA_KDS * 60;

    return `

        <article

            id="kdsPedido${Number(pedido.id)}"

            class="kds-pedido

                ${clasePedidoKDS(pedido.estado)}

                ${demora ? "demora" : ""}">

            <div class="kds-pedido-header">

                <h2>

                    ${seguroPedido(pedido.codigo || codigoPedido(pedido.id))}

                </h2>

                <div class="kds-temporizador">

                    <i class="fa-solid fa-stopwatch"></i>

                    <span id="kdsTiempo${Number(pedido.id)}">

                        ${formatoTiempoKDS(segundos)}

                    </span>

                </div>

            </div>

            <div class="kds-pedido-body">

                <div class="kds-pedido-info">

                    ${modalidadHTMLKDS(pedido)}

                    <span>

                        ${nombreEstadoKDS(pedido.estado)}

                    </span>

                </div>

                <div class="kds-pedido-info">

                    <span>

                        ${seguroPedido(pedido.cliente || "Consumidor final")}

                    </span>

                    <span>

                        ${seguroPedido(pedido.canal || "")}

                    </span>

                </div>

                <hr class="kds-separador">

                <div class="kds-platos">

                    ${(pedido.platos || []).map(plato => `

                        <div class="kds-plato">

                            <span class="kds-cantidad">

                                ${Number(plato.cantidad)}

                            </span>

                            <div class="kds-plato-info">

                                <h3>

                                    ${seguroPedido(plato.nombre)}

                                </h3>

                                ${observacionHTMLKDS(plato.observaciones)}

                            </div>

                        </div>

                    `).join("")}

                </div>

                ${pedido.observaciones ? `

                    <hr class="kds-separador">

                    ${observacionHTMLKDS(

                        "Observaciones del pedido: " +

                        pedido.observaciones

                    )}

                ` : ""}

                ${botonPedidoKDS(pedido)}

            </div>

        </article>

    `;

}

function renderizarPedidosKDS(forzar = false) {

    const pedidos = obtenerPedidosKDS();

    const filtrados = pedidos.filter(p =>

        filtroKDS === "Todos" ||

        p.estado === filtroKDS

    );

    const firma = JSON.stringify({

        filtro: filtroKDS,

        pedidos: filtrados

    });

    if (!forzar && firma === firmaPedidosKDS) {

        actualizarTemporizadoresKDS();

        return;

    }

    firmaPedidosKDS = firma;

    const contenedor = document.getElementById(

        "kdsPedidos"

    );

    if (!filtrados.length) {

        contenedor.innerHTML = `

            <div class="kds-vacio">

                <i class="fa-solid fa-clipboard-check"></i>

                <h2>No hay pedidos en este estado</h2>

                <p>

                    Los pedidos aparecerán automáticamente

                    cuando sean confirmados desde Caja.

                </p>

            </div>

        `;

        return;

    }

    contenedor.innerHTML = filtrados

        .map(tarjetaPedidoKDS)

        .join("");

}


document.querySelectorAll(

    ".kds-filtro"

).forEach(boton => {

    boton.addEventListener("click", () => {

        filtroKDS = boton.dataset.estado;

        document.querySelectorAll(

            ".kds-filtro"

        ).forEach(b => {

            b.classList.remove("activo");

        });

        boton.classList.add("activo");

        renderizarPedidosKDS(true);

    });

});

async function cambiarEstadoKDS(id, nuevoEstado) {

    const pedido = obtenerPedidos().find(p =>

        Number(p.id) === Number(id)

    );

    if (!pedido) {

        mostrarAvisoKDS("El pedido no existe.");

        return;

    }

    const transicionValida =

        (
            pedido.estado === "Confirmado" &&
            nuevoEstado === "En cocina"
        )

        ||

        (
            pedido.estado === "En cocina" &&
            nuevoEstado === "Listo"
        );

    if (!transicionValida) {

        mostrarAvisoKDS(

            "El pedido ya cambió de estado."

        );

        actualizarKDS(true);

        return;

    }

    if (nuevoEstado === "Listo") {

        const texto =

            "Confirma que todos los platillos están preparados.";

        let confirmado;

        if (typeof Swal !== "undefined") {

            const resultado = await Swal.fire({

                title: "¿Pedido listo?",

                text: texto,

                icon: "question",

                background: "#252525",

                color: "#FFFFFF",

                iconColor: "#C5A059",

                showCancelButton: true,

                confirmButtonText: "Sí, marcar listo",

                cancelButtonText: "Cancelar",

                confirmButtonColor: "#28743A",

                cancelButtonColor: "#555555"

            });

            confirmado = resultado.isConfirmed;

        } else {

            confirmado = confirm(texto);

        }

        if (!confirmado) return;

    }

    try {

        cambiarEstadoPedido(

            Number(id),

            nuevoEstado,

            "Cocina"

        );

        const actualizado = obtenerPedidos().find(p =>

            Number(p.id) === Number(id)

        );

        if (!actualizado ||

            actualizado.estado !== nuevoEstado) {

            throw new Error(

                "No se pudo actualizar el pedido."

            );

        }

        actualizarKDS(true);

        mostrarAvisoKDS(

            nuevoEstado === "Listo"

                ? pedido.codigo + " listo. Estado actualizado para Caja."

                : pedido.codigo + " en preparación."

        );

    } catch (error) {

        mostrarAvisoKDS(

            error.message || "Error al actualizar el pedido."

        );

        actualizarKDS(true);

    }

}

function mostrarAvisoKDS(mensaje) {

    const aviso = document.getElementById("kdsAviso");

    aviso.textContent = mensaje;

    aviso.classList.add("visible");

    clearTimeout(temporizadorAvisoKDS);

    temporizadorAvisoKDS = setTimeout(() => {

        aviso.classList.remove("visible");

    }, 4500);

}


function reproducirSonidoKDS() {

    if (!sonidoKDS || !contextoAudioKDS) return;

    if (contextoAudioKDS.state !== "running") return;

    const ahora = contextoAudioKDS.currentTime;

    [660, 880, 1046].forEach((frecuencia, i) => {

        const oscilador = contextoAudioKDS.createOscillator();

        const volumen = contextoAudioKDS.createGain();

        const inicio = ahora + i * 0.16;

        oscilador.type = "sine";

        oscilador.frequency.value = frecuencia;

        volumen.gain.setValueAtTime(0.10, inicio);

        volumen.gain.exponentialRampToValueAtTime(

            0.001,

            inicio + 0.15

        );

        oscilador.connect(volumen);

        volumen.connect(contextoAudioKDS.destination);

        oscilador.start(inicio);

        oscilador.stop(inicio + 0.16);

    });

}


document.getElementById(

    "kdsSonido"

).addEventListener("click", async () => {

    try {

        if (!sonidoKDS) {

            const AudioContextKDS =

                window.AudioContext ||

                window.webkitAudioContext;

            if (!AudioContextKDS) {

                throw new Error(

                    "El navegador no admite sonido."

                );

            }

            if (!contextoAudioKDS) {

                contextoAudioKDS = new AudioContextKDS();

            }

            await contextoAudioKDS.resume();

            sonidoKDS = true;

            reproducirSonidoKDS();

        } else {

            sonidoKDS = false;

        }

        document.getElementById(

            "kdsSonido"

        ).innerHTML = sonidoKDS

            ? '<i class="fa-solid fa-volume-high"></i>'

            : '<i class="fa-solid fa-volume-xmark"></i>';

        document.getElementById(

            "kdsSonido"

        ).title = sonidoKDS

            ? "Desactivar sonido"

            : "Activar sonido";

        mostrarAvisoKDS(

            sonidoKDS

                ? "Notificaciones sonoras activadas."

                : "Notificaciones sonoras desactivadas."

        );

    } catch (error) {

        sonidoKDS = false;

        mostrarAvisoKDS(error.message);

    }

});


function detectarNuevosPedidosKDS() {

    const actuales = obtenerPedidosKDS()

        .filter(p => p.estado === "Confirmado");

    const nuevos = actuales.filter(p =>

        !pedidosConocidosKDS.has(Number(p.id))

    );

    if (!primeraCargaKDS && nuevos.length) {

        reproducirSonidoKDS();

        mostrarAvisoKDS(

            nuevos.length === 1

                ? "Nuevo pedido: " + nuevos[0].codigo

                : nuevos.length + " nuevos pedidos recibidos."

        );

    }

    actuales.forEach(p => {

        pedidosConocidosKDS.add(Number(p.id));

    });

    primeraCargaKDS = false;

}

document.getElementById(

    "kdsPantallaCompleta"

).addEventListener("click", async () => {

    try {

        if (!document.fullscreenElement) {

            await document.documentElement.requestFullscreen();

        } else {

            await document.exitFullscreen();

        }

    } catch (error) {

        mostrarAvisoKDS(

            "No fue posible activar la pantalla completa."

        );

    }

});


document.addEventListener(

    "fullscreenchange",

    () => {

        const boton = document.getElementById(

            "kdsPantallaCompleta"

        );

        boton.innerHTML = document.fullscreenElement

            ? '<i class="fa-solid fa-compress"></i>'

            : '<i class="fa-solid fa-expand"></i>';

        boton.title = document.fullscreenElement

            ? "Salir de pantalla completa"

            : "Pantalla completa";

    }

);

function actualizarKDS(forzar = false) {

    detectarNuevosPedidosKDS();

    actualizarIndicadoresKDS();

    renderizarPedidosKDS(forzar);

    actualizarTemporizadoresKDS();

    document.getElementById(

        "kdsUltimaActualizacion"

    ).textContent =

        "Última actualización: " +

        new Date().toLocaleTimeString("es-HN");

}


// ACTUALIZACIÓN MANUAL

document.getElementById(

    "kdsActualizar"

).addEventListener("click", () => {

    actualizarKDS(true);

    mostrarAvisoKDS("Pedidos actualizados.");

});


// SINCRONIZACIÓN ENTRE PESTAÑAS

window.addEventListener("storage", event => {

    if (

        event.key === "corrales_pedidos" ||

        event.key === null

    ) {

        actualizarKDS();

    }

});


window.addEventListener(

    "pedidosActualizados",

    () => actualizarKDS()

);


// RELOJ Y TEMPORIZADORES

setInterval(() => {

    actualizarRelojKDS();

    actualizarTemporizadoresKDS();

}, 1000);


// ACTUALIZACIÓN DE PEDIDOS

setInterval(() => {

    actualizarKDS();

}, 3000);


// INICIALIZACIÓN

actualizarRelojKDS();

actualizarKDS(true);


console.log(

    "Corrales Restaurant: Kitchen Display System activo."

);

