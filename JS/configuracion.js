
// =====================================
// CONFIGURACIÓN DEL SISTEMA
// CORRALES RESTAURANT
// =====================================

const CLAVE_CONFIGURACION = "corrales_configuracion";

const DIAS_CONFIGURACION = [
    "Lunes",
    "Martes",
    "Miércoles",
    "Jueves",
    "Viernes",
    "Sábado",
    "Domingo"
];

const CONFIGURACION_INICIAL = {

    general: {

        nombre: "Corrales Restaurant",

        telefono: "",

        correo: "",

        direccion: "",

        moneda: "HNL",

        sitioWeb: "https://corralesrestaurant.lat",

        descripcion: "Restaurante de comida y atención familiar."

    },

    horarios: DIAS_CONFIGURACION.map(dia => ({

        dia,

        activo: true,

        apertura: "08:00",

        cierre: "21:00"

    })),

    zonas: [

        {
            id: 1,
            nombre: "Zona centro",
            tarifa: 30,
            activo: true,
            descripcion: ""
        },

        {
            id: 2,
            nombre: "Zona residencial",
            tarifa: 50,
            activo: true,
            descripcion: ""
        },

        {
            id: 3,
            nombre: "Zona periférica",
            tarifa: 80,
            activo: true,
            descripcion: ""
        }

    ],

    modalidades: {

        Local: true,

        Recoger: true,

        Domicilio: true

    },

    catalogo: {

        activo: true,

        mostrarPrecios: true,

        mostrarFotos: true,

        mostrarTiempo: true,

        mostrarDisponibilidad: true,

        mensaje: "¡Bienvenido a Corrales Restaurant! Disfruta nuestro menú.",

        mensajeCerrado: "En este momento no estamos recibiendo pedidos."

    }

};

function obtenerConfiguracion() {

    const inicial = JSON.parse(
        JSON.stringify(CONFIGURACION_INICIAL)
    );

    try {

        const datos = JSON.parse(
            localStorage.getItem(CLAVE_CONFIGURACION)
            || "null"
        );

        if (!datos || typeof datos !== "object") {

            return inicial;

        }

        return {

            general: {
                ...inicial.general,
                ...datos.general
            },

            horarios: Array.isArray(datos.horarios)
                ? datos.horarios
                : inicial.horarios,

            zonas: Array.isArray(datos.zonas)
                ? datos.zonas
                : inicial.zonas,

            modalidades: {
                ...inicial.modalidades,
                ...datos.modalidades
            },

            catalogo: {
                ...inicial.catalogo,
                ...datos.catalogo
            }

        };

    } catch (error) {

        return inicial;

    }

}

let configuracion = obtenerConfiguracion();

let seccionConfiguracionActual = "general";

function guardarConfiguracion() {

    localStorage.setItem(

        CLAVE_CONFIGURACION,

        JSON.stringify(configuracion)

    );

    window.dispatchEvent(
        new Event("configuracionActualizada")
    );

}

function obtenerZonasActivas() {

    return obtenerConfiguracion()
        .zonas.filter(z => z.activo);

}

function obtenerTarifaDomicilio(id) {

    const zona = obtenerZonasActivas().find(
        z => z.id === Number(id)
    );

    return zona ? Number(zona.tarifa) : null;

}

function obtenerModalidadesActivas() {

    const modalidades =
        obtenerConfiguracion().modalidades;

    return Object.keys(modalidades).filter(
        modalidad => modalidades[modalidad] === true
    );

}

function minutosConfiguracion(hora) {

    const [h, m] = hora.split(":").map(Number);

    return h * 60 + m;

}

function restauranteAbierto(fecha = new Date()) {

    const horarios = obtenerConfiguracion().horarios;

    const diaActual = (fecha.getDay() + 6) % 7;

    const diaAnterior = (diaActual + 6) % 7;

    const minutos =
        fecha.getHours() * 60 + fecha.getMinutes();

    const hoy = horarios.find(
        h => h.dia === DIAS_CONFIGURACION[diaActual]
    );

    const ayer = horarios.find(
        h => h.dia === DIAS_CONFIGURACION[diaAnterior]
    );

    if (hoy?.activo) {

        const apertura = minutosConfiguracion(hoy.apertura);

        const cierre = minutosConfiguracion(hoy.cierre);

        if (apertura < cierre &&
            minutos >= apertura &&
            minutos < cierre) {

            return true;

        }

        if (apertura > cierre &&
            minutos >= apertura) {

            return true;

        }

    }

    // Horarios que terminan después de medianoche.

    if (ayer?.activo) {

        const apertura = minutosConfiguracion(ayer.apertura);

        const cierre = minutosConfiguracion(ayer.cierre);

        if (apertura > cierre && minutos < cierre) {

            return true;

        }

    }

    return false;

}

function catalogoDisponible() {

    return obtenerConfiguracion().catalogo.activo &&
        restauranteAbierto();

}

function fechaConfiguracion() {

    const f = new Date();

    return f.getFullYear() + "-" +
        String(f.getMonth() + 1).padStart(2, "0") + "-" +
        String(f.getDate()).padStart(2, "0");

}

function errorConfiguracion(mensaje) {

    const error = document.getElementById(
        "errorConfiguracion"
    );

    if (!error) return;

    error.textContent = mensaje;

    error.classList.add("visible");

}

function confirmarGuardadoConfiguracion() {

    guardarConfiguracion();

    mensajeInventario(
        "Configuración guardada correctamente."
    );

}

function switchConfiguracion(id, activo, etiqueta) {

    return `

        <label class="conf-switch">

            <input type="checkbox"
                id="${id}"
                aria-label="${textoSeguro(etiqueta)}"
                ${activo ? "checked" : ""}>

            <span></span>

        </label>

    `;

}

function opcionConfiguracion(
    id, titulo, descripcion, activo
) {

    return `

        <div class="conf-opcion">

            <div>

                <h4>${textoSeguro(titulo)}</h4>

                <p>${textoSeguro(descripcion)}</p>

            </div>

            ${switchConfiguracion(id, activo, titulo)}

        </div>

    `;

}

function footerConfiguracion() {

    return `

        <div class="conf-error"
            id="errorConfiguracion">
        </div>

        <div class="conf-footer">

            <button type="button"
                class="conf-boton-secundario"
                onclick="cambiarSeccionConfiguracion(
                    seccionConfiguracionActual
                )">

                Cancelar

            </button>

            <button type="submit"
                class="conf-boton">

                <i class="fa-solid fa-floppy-disk"></i>

                Guardar cambios

            </button>

        </div>

    `;

}

// =====================================
// PANTALLA PRINCIPAL
// =====================================

function renderizarConfiguracion() {

    configuracion = obtenerConfiguracion();

    const contenedor =
        document.getElementById("moduloDinamico");

    const secciones = [

        ["general", "Información general", "fa-store"],

        ["horarios", "Horarios de atención", "fa-clock"],

        ["zonas", "Zonas de domicilio", "fa-location-dot"],

        ["modalidades", "Modalidades de pedidos", "fa-bag-shopping"],

        ["catalogo", "Catálogo digital", "fa-utensils"],

        ["respaldo", "Respaldo de datos", "fa-database"]

    ];

    contenedor.innerHTML = `

        <div class="conf-encabezado">

            <h1>Configuración del sistema</h1>

            <p>
                Personalización y parámetros
                generales del restaurante.
            </p>

        </div>

        <div class="conf-layout">

            <nav class="conf-menu">

                ${secciones.map(s => `

                    <button class="conf-menu-item"
                        data-configuracion="${s[0]}"
                        onclick="cambiarSeccionConfiguracion('${s[0]}')">

                        <i class="fa-solid ${s[2]}"></i>

                        ${s[1]}

                        <i class="fa-solid fa-chevron-right"></i>

                    </button>

                `).join("")}

            </nav>

            <section class="conf-panel"
                id="contenidoConfiguracion">
            </section>

        </div>

        <dialog class="conf-modal"
            id="modalConfiguracion">
        </dialog>

    `;

    cambiarSeccionConfiguracion(
        seccionConfiguracionActual
    );

}

function cambiarSeccionConfiguracion(seccion) {

    seccionConfiguracionActual = seccion;

    configuracion = obtenerConfiguracion();

    document.querySelectorAll(".conf-menu-item")
        .forEach(boton => {

            boton.classList.toggle(

                "activo",

                boton.dataset.configuracion === seccion

            );

        });

    switch (seccion) {

        case "general":

            renderizarConfiguracionGeneral();

            break;

        case "horarios":

            renderizarHorariosConfiguracion();

            break;

        case "zonas":

            renderizarZonasConfiguracion();

            break;

        case "modalidades":

            renderizarModalidadesConfiguracion();

            break;

        case "catalogo":

            renderizarCatalogoConfiguracion();

            break;

        case "respaldo":

            renderizarRespaldoConfiguracion();

            break;

    }

}


// =====================================
// INFORMACIÓN GENERAL
// =====================================

function renderizarConfiguracionGeneral() {

    const g = configuracion.general;

    document.getElementById(
        "contenidoConfiguracion"
    ).innerHTML = `

        <h2>Información del restaurante</h2>

        <p class="conf-descripcion">
            Administra la identidad comercial
            y los datos generales del establecimiento.
        </p>

        <div class="conf-identidad">

            <img src="image/corrales.jpeg"
                class="conf-logo"
                alt="Corrales Restaurant">

            <div>

                <h3>${textoSeguro(g.nombre)}</h3>

                <p>Identidad comercial del restaurante.</p>

                <p>
                    El logotipo utiliza el archivo
                    image/corrales.jpeg del proyecto.
                </p>

            </div>

        </div>

        <form onsubmit="guardarConfiguracionGeneral(event)">

            <div class="conf-campo">

                <label>Nombre comercial</label>

                <input id="confNombre"
                    value="${textoSeguro(g.nombre)}"
                    required>

            </div>

            <div class="conf-dos-columnas">

                <div class="conf-campo">

                    <label>Teléfono</label>

                    <input type="tel"
                        id="confTelefono"
                        value="${textoSeguro(g.telefono)}"
                        placeholder="+504 0000-0000">

                </div>

                <div class="conf-campo">

                    <label>Correo electrónico</label>

                    <input type="email"
                        id="confCorreo"
                        value="${textoSeguro(g.correo)}">

                </div>

            </div>

            <div class="conf-campo">

                <label>Dirección del establecimiento</label>

                <textarea id="confDireccion">${textoSeguro(
                    g.direccion
                )}</textarea>

            </div>

            <div class="conf-dos-columnas">

                <div class="conf-campo">

                    <label>Sitio web</label>

                    <input type="url"
                        id="confWeb"
                        value="${textoSeguro(g.sitioWeb)}">

                </div>

                <div class="conf-campo">

                    <label>Moneda del sistema</label>

                    <input value="HNL - Lempira hondureño (L)"
                        readonly>

                </div>

            </div>

            <div class="conf-campo">

                <label>Descripción del restaurante</label>

                <textarea id="confDescripcion">${textoSeguro(
                    g.descripcion
                )}</textarea>

            </div>

            ${footerConfiguracion()}

        </form>

    `;

}

function guardarConfiguracionGeneral(event) {

    event.preventDefault();

    const nombre = document.getElementById(
        "confNombre"
    ).value.trim();

    if (!nombre) {

        errorConfiguracion(
            "El nombre comercial es obligatorio."
        );

        return;

    }

    const sitioWeb = document.getElementById(
        "confWeb"
    ).value.trim();

    if (sitioWeb && !/^https?:\/\//i.test(sitioWeb)) {

        errorConfiguracion(
            "El sitio web debe comenzar con https:// o http://."
        );

        return;

    }

    configuracion.general = {

        nombre,

        telefono: document.getElementById(
            "confTelefono"
        ).value.trim(),

        correo: document.getElementById(
            "confCorreo"
        ).value.trim(),

        direccion: document.getElementById(
            "confDireccion"
        ).value.trim(),

        sitioWeb,

        moneda: "HNL",

        descripcion: document.getElementById(
            "confDescripcion"
        ).value.trim()

    };

    confirmarGuardadoConfiguracion();

    renderizarConfiguracionGeneral();

}

// =====================================
// HORARIOS DE ATENCIÓN
// =====================================

function renderizarHorariosConfiguracion() {

    document.getElementById(
        "contenidoConfiguracion"
    ).innerHTML = `

        <h2>Horarios de atención</h2>

        <p class="conf-descripcion">
            Configura los días y horarios
            de funcionamiento del restaurante.
        </p>

        <div class="conf-aviso">

            <i class="fa-solid fa-circle-info"></i>

            Estado según el horario actual:

            <strong>
                ${restauranteAbierto()
                    ? "Abierto"
                    : "Cerrado"}
            </strong>

        </div>

        <form onsubmit="guardarHorariosConfiguracion(event)">

            <div class="conf-panel-header">

                <h3>Horario semanal</h3>

                <button type="button"
                    class="conf-boton-secundario"
                    onclick="copiarHorarioConfiguracion()">

                    <i class="fa-solid fa-copy"></i>

                    Copiar horario del lunes

                </button>

            </div>

            ${configuracion.horarios.map((h, i) => `

                <div class="conf-horario">

                    <label class="conf-switch">

                        <input type="checkbox"
                            id="horarioActivo${i}"
                            aria-label="Habilitar ${textoSeguro(h.dia)}"
                            onchange="cambiarEstadoHorario(${i})"
                            ${h.activo ? "checked" : ""}>

                        <span></span>

                    </label>

                    <strong>${textoSeguro(h.dia)}</strong>

                    <input type="time"
                        id="horarioApertura${i}"
                        aria-label="Apertura ${textoSeguro(h.dia)}"
                        value="${h.apertura}"
                        ${h.activo ? "" : "disabled"}
                        required>

                    <span>a</span>

                    <input type="time"
                        id="horarioCierre${i}"
                        aria-label="Cierre ${textoSeguro(h.dia)}"
                        value="${h.cierre}"
                        ${h.activo ? "" : "disabled"}
                        required>

                </div>

            `).join("")}

            <div class="conf-aviso">

                Si la hora de cierre es menor
                que la de apertura, el horario
                finalizará al día siguiente.

            </div>

            ${footerConfiguracion()}

        </form>

    `;

}

function cambiarEstadoHorario(indice) {

    const activo = document.getElementById(
        "horarioActivo" + indice
    ).checked;

    document.getElementById(
        "horarioApertura" + indice
    ).disabled = !activo;

    document.getElementById(
        "horarioCierre" + indice
    ).disabled = !activo;

}

function copiarHorarioConfiguracion() {

    const apertura = document.getElementById(
        "horarioApertura0"
    ).value;

    const cierre = document.getElementById(
        "horarioCierre0"
    ).value;

    for (let i = 1; i < 7; i++) {

        document.getElementById(
            "horarioApertura" + i
        ).value = apertura;

        document.getElementById(
            "horarioCierre" + i
        ).value = cierre;

    }

}

function guardarHorariosConfiguracion(event) {

    event.preventDefault();

    const horarios = DIAS_CONFIGURACION.map(
        (dia, i) => ({

            dia,

            activo: document.getElementById(
                "horarioActivo" + i
            ).checked,

            apertura: document.getElementById(
                "horarioApertura" + i
            ).value,

            cierre: document.getElementById(
                "horarioCierre" + i
            ).value

        })
    );

    const incorrecto = horarios.find(h =>

        h.activo && (

            !h.apertura ||

            !h.cierre ||

            h.apertura === h.cierre

        )

    );

    if (incorrecto) {

        errorConfiguracion(

            "Verifica el horario del día " +
            incorrecto.dia + "."

        );

        return;

    }

    configuracion.horarios = horarios;

    confirmarGuardadoConfiguracion();

    renderizarHorariosConfiguracion();

}

// =====================================
// ZONAS DE DOMICILIO
// =====================================

function renderizarZonasConfiguracion() {

    document.getElementById(
        "contenidoConfiguracion"
    ).innerHTML = `

        <div class="conf-panel-header">

            <div>

                <h2>Zonas de domicilio</h2>

                <p class="conf-descripcion">
                    Administra las zonas de cobertura
                    y sus respectivas tarifas.
                </p>

            </div>

            <button class="conf-boton"
                onclick="abrirFormularioZona()">

                <i class="fa-solid fa-plus"></i>

                Nueva zona

            </button>

        </div>

        <div class="tabla-contenedor">

            <table>

                <thead>

                    <tr>

                        <th>Código</th>

                        <th>Zona</th>

                        <th>Tarifa</th>

                        <th>Estado</th>

                        <th>Acciones</th>

                    </tr>

                </thead>

                <tbody>

                    ${configuracion.zonas.length

                        ? configuracion.zonas.map(z => `

                            <tr>

                                <td>
                                    ZON-${String(z.id).padStart(3, "0")}
                                </td>

                                <td>

                                    <strong>
                                        ${textoSeguro(z.nombre)}
                                    </strong>

                                </td>

                                <td>${moneda(z.tarifa)}</td>

                                <td>

                                    <span class="conf-estado
                                        ${z.activo
                                            ? "conf-activo"
                                            : "conf-inactivo"}">

                                        ${z.activo
                                            ? "Activa"
                                            : "Inactiva"}

                                    </span>

                                </td>

                                <td>

                                    <button class="conf-accion"
                                        title="Editar zona"
                                        onclick="abrirFormularioZona(${z.id})">

                                        <i class="fa-solid fa-pen"></i>

                                    </button>

                                    <button class="conf-accion"
                                        title="Cambiar estado"
                                        onclick="confirmarEstadoZona(${z.id})">

                                        <i class="fa-solid fa-power-off"></i>

                                    </button>

                                </td>

                            </tr>

                        `).join("")

                        : `<tr>
                            <td colspan="5">
                                No existen zonas registradas.
                            </td>
                        </tr>`

                    }

                </tbody>

            </table>

        </div>

        <div class="conf-aviso">

            <i class="fa-solid fa-circle-info"></i>

            Las zonas activas estarán disponibles
            al registrar pedidos a domicilio.
            Las modificaciones de tarifas no
            cambiarán los pedidos anteriores.

        </div>

    `;

}

function abrirModalConfiguracion(titulo, contenido) {

    const modal = document.getElementById(
        "modalConfiguracion"
    );

    modal.innerHTML = `

        <div class="conf-modal-header">

            <h2>${textoSeguro(titulo)}</h2>

            <button class="conf-cerrar"
                onclick="cerrarModalConfiguracion()">

                <i class="fa-solid fa-xmark"></i>

            </button>

        </div>

        ${contenido}

    `;

    if (!modal.open) modal.showModal();

}

function cerrarModalConfiguracion() {

    document.getElementById(
        "modalConfiguracion"
    ).close();

}

function abrirFormularioZona(id = null) {

    const zona = configuracion.zonas.find(
        z => z.id === id
    );

    abrirModalConfiguracion(

        zona ? "Editar zona" : "Registrar zona",

        `

        <form onsubmit="guardarFormularioZona(event, ${id})">

            <div class="conf-modal-body">

                <div class="conf-campo">

                    <label>Nombre de la zona</label>

                    <input id="zonaNombre"
                        value="${textoSeguro(zona?.nombre || "")}"
                        required>

                </div>

                <div class="conf-campo">

                    <label>Tarifa de domicilio (L)</label>

                    <input type="number"
                        id="zonaTarifa"
                        min="0"
                        step="0.01"
                        value="${zona?.tarifa ?? ""}"
                        required>

                </div>

                <div class="conf-campo">

                    <label>Descripción o cobertura</label>

                    <textarea id="zonaDescripcion">${textoSeguro(
                        zona?.descripcion || ""
                    )}</textarea>

                </div>

                ${opcionConfiguracion(

                    "zonaActiva",

                    "Zona activa",

                    "Disponible para pedidos a domicilio.",

                    zona?.activo !== false

                )}

                <div class="conf-error"
                    id="errorConfiguracion">
                </div>

            </div>

            <div class="conf-modal-footer">

                <button type="button"
                    class="conf-boton-secundario"
                    onclick="cerrarModalConfiguracion()">

                    Cancelar

                </button>

                <button type="submit"
                    class="conf-boton">

                    Guardar zona

                </button>

            </div>

        </form>

    `);

}

function guardarFormularioZona(event, id) {

    event.preventDefault();

    const nombre = document.getElementById(
        "zonaNombre"
    ).value.trim();

    const tarifaTexto = document.getElementById(
        "zonaTarifa"
    ).value;

    const tarifa = Number(tarifaTexto);

    if (!nombre || tarifaTexto === "" ||
        !Number.isFinite(tarifa) || tarifa < 0) {

        errorConfiguracion(
            "Completa el nombre y una tarifa válida."
        );

        return;

    }

    if (configuracion.zonas.some(z =>

        z.id !== id &&

        z.nombre.toLowerCase() === nombre.toLowerCase()

    )) {

        errorConfiguracion(
            "Ya existe una zona con ese nombre."
        );

        return;

    }

    const datos = {

        nombre,

        tarifa: Math.round(tarifa * 100) / 100,

        descripcion: document.getElementById(
            "zonaDescripcion"
        ).value.trim(),

        activo: document.getElementById(
            "zonaActiva"
        ).checked

    };

    if (id === null) {

        const nuevoId = Math.max(

            0,

            ...configuracion.zonas.map(z => z.id)

        ) + 1;

        configuracion.zonas.push({

            id: nuevoId,

            ...datos

        });

    } else {

        const indice = configuracion.zonas.findIndex(
            z => z.id === id
        );

        if (indice === -1) return;

        configuracion.zonas[indice] = {

            ...configuracion.zonas[indice],

            ...datos

        };

    }

    guardarConfiguracion();

    cerrarModalConfiguracion();

    renderizarZonasConfiguracion();

    mensajeInventario(
        "Zona guardada correctamente."
    );

}

function confirmarEstadoZona(id) {

    const zona = configuracion.zonas.find(
        z => z.id === id
    );

    if (!zona) return;

    abrirModalConfiguracion(

        "Cambiar estado de zona",

        `

        <div class="conf-modal-body">

            <div class="conf-aviso">

                ¿Deseas ${zona.activo
                    ? "desactivar"
                    : "activar"}

                la zona

                <strong>
                    ${textoSeguro(zona.nombre)}
                </strong>?

            </div>

        </div>

        <div class="conf-modal-footer">

            <button class="conf-boton-secundario"
                onclick="cerrarModalConfiguracion()">

                Cancelar

            </button>

            <button class="conf-boton"
                onclick="cambiarEstadoZona(${id})">

                Confirmar

            </button>

        </div>

    `);

}

function cambiarEstadoZona(id) {

    const zona = configuracion.zonas.find(
        z => z.id === id
    );

    if (!zona) return;

    zona.activo = !zona.activo;

    guardarConfiguracion();

    cerrarModalConfiguracion();

    renderizarZonasConfiguracion();

}

// =====================================
// MODALIDADES DE PEDIDOS
// =====================================

function renderizarModalidadesConfiguracion() {

    const m = configuracion.modalidades;

    document.getElementById(
        "contenidoConfiguracion"
    ).innerHTML = `

        <h2>Modalidades de pedidos</h2>

        <p class="conf-descripcion">

            Selecciona las modalidades de atención
            disponibles para los clientes.

        </p>

        <form onsubmit="guardarModalidadesConfiguracion(event)">

            ${opcionConfiguracion(

                "modalidadLocal",

                "Consumo en el restaurante",

                "Permite registrar pedidos para mesas.",

                m.Local

            )}

            ${opcionConfiguracion(

                "modalidadRecoger",

                "Pedidos para recoger",

                "El cliente recoge su pedido en el establecimiento.",

                m.Recoger

            )}

            ${opcionConfiguracion(

                "modalidadDomicilio",

                "Pedidos a domicilio",

                "Permite registrar dirección y tarifa de envío.",

                m.Domicilio

            )}

            <div class="conf-aviso">

                Los cambios se aplicarán a los
                nuevos pedidos cuando integremos
                Caja y el catálogo digital.

            </div>

            ${footerConfiguracion()}

        </form>

    `;

}

function guardarModalidadesConfiguracion(event) {

    event.preventDefault();

    const modalidades = {

        Local: document.getElementById(
            "modalidadLocal"
        ).checked,

        Recoger: document.getElementById(
            "modalidadRecoger"
        ).checked,

        Domicilio: document.getElementById(
            "modalidadDomicilio"
        ).checked

    };

    if (!Object.values(modalidades).some(Boolean)) {

        errorConfiguracion(
            "Debes habilitar al menos una modalidad."
        );

        return;

    }

    if (modalidades.Domicilio &&
        !configuracion.zonas.some(z => z.activo)) {

        errorConfiguracion(
            "Registra una zona activa para habilitar domicilios."
        );

        return;

    }

    configuracion.modalidades = modalidades;

    confirmarGuardadoConfiguracion();

}


// =====================================
// CATÁLOGO DIGITAL
// =====================================

function renderizarCatalogoConfiguracion() {

    const c = configuracion.catalogo;

    document.getElementById(
        "contenidoConfiguracion"
    ).innerHTML = `

        <h2>Catálogo digital</h2>

        <p class="conf-descripcion">

            Personaliza la información que
            visualizarán los clientes.

        </p>

        <form onsubmit="guardarCatalogoConfiguracion(event)">

            ${opcionConfiguracion(

                "catalogoActivo",

                "Catálogo habilitado",

                "Permite recibir pedidos mediante el catálogo.",

                c.activo

            )}

            ${opcionConfiguracion(

                "catalogoPrecios",

                "Mostrar precios",

                "Muestra los precios en las tarjetas de platillos.",

                c.mostrarPrecios

            )}

            ${opcionConfiguracion(

                "catalogoFotos",

                "Mostrar fotografías",

                "Presenta imágenes de los productos disponibles.",

                c.mostrarFotos

            )}

            ${opcionConfiguracion(

                "catalogoTiempo",

                "Tiempo estimado de preparación",

                "Muestra el tiempo aproximado de cada platillo.",

                c.mostrarTiempo

            )}

            ${opcionConfiguracion(

                "catalogoDisponibilidad",

                "Mostrar disponibilidad",

                "Identifica los platillos temporalmente agotados.",

                c.mostrarDisponibilidad

            )}

            <div class="conf-seccion">

                <h3>Mensajes personalizados</h3>

                <div class="conf-campo">

                    <label>Mensaje de bienvenida</label>

                    <textarea id="catalogoMensaje">${textoSeguro(
                        c.mensaje
                    )}</textarea>

                </div>

                <div class="conf-campo">

                    <label>Mensaje fuera del horario de atención</label>

                    <textarea id="catalogoMensajeCerrado">${textoSeguro(
                        c.mensajeCerrado
                    )}</textarea>

                </div>

            </div>

            <div class="conf-aviso">

                Los precios y totales del pedido
                siempre deberán mostrarse antes
                de que el cliente confirme su compra.

                Los productos no disponibles
                no podrán agregarse al carrito.

            </div>

            ${footerConfiguracion()}

        </form>

    `;

}

function guardarCatalogoConfiguracion(event) {

    event.preventDefault();

    configuracion.catalogo = {

        activo: document.getElementById(
            "catalogoActivo"
        ).checked,

        mostrarPrecios: document.getElementById(
            "catalogoPrecios"
        ).checked,

        mostrarFotos: document.getElementById(
            "catalogoFotos"
        ).checked,

        mostrarTiempo: document.getElementById(
            "catalogoTiempo"
        ).checked,

        mostrarDisponibilidad: document.getElementById(
            "catalogoDisponibilidad"
        ).checked,

        mensaje: document.getElementById(
            "catalogoMensaje"
        ).value.trim(),

        mensajeCerrado: document.getElementById(
            "catalogoMensajeCerrado"
        ).value.trim()

    };

    confirmarGuardadoConfiguracion();

}

// =====================================
// RESPALDO DE DATOS
// =====================================

function obtenerClavesCorrales() {

    return Object.keys(localStorage).filter(

        clave => clave.startsWith("corrales_")

    );

}

function obtenerTamanoAlmacenamiento() {

    let total = 0;

    obtenerClavesCorrales().forEach(clave => {

        total += new Blob([

            clave,

            localStorage.getItem(clave) || ""

        ]).size;

    });

    return total;

}

function formatoTamanoConfiguracion(bytes) {

    if (bytes < 1024) {

        return bytes + " bytes";

    }

    if (bytes < 1048576) {

        return (bytes / 1024).toFixed(2) + " KB";

    }

    return (bytes / 1048576).toFixed(2) + " MB";

}

function renderizarRespaldoConfiguracion() {

    document.getElementById(
        "contenidoConfiguracion"
    ).innerHTML = `

        <h2>Respaldo de información</h2>

        <p class="conf-descripcion">

            Administra el almacenamiento local
            de la demostración académica.

        </p>

        <div class="conf-aviso">

            <strong>Almacenamiento utilizado:</strong>

            ${formatoTamanoConfiguracion(
                obtenerTamanoAlmacenamiento()
            )}

            <br>

            <strong>Claves almacenadas:</strong>

            ${obtenerClavesCorrales().length}

            <br>

            Los datos permanecen en este navegador.

        </div>

        <div class="conf-respaldo">

            <div class="conf-respaldo-icono">

                <i class="fa-solid fa-download"></i>

            </div>

            <div class="conf-respaldo-info">

                <h4>Exportar respaldo</h4>

                <p>
                    Descarga los registros locales
                    en un archivo JSON.
                </p>

            </div>

            <button class="conf-boton"
                onclick="exportarRespaldoCorrales()">

                Exportar

            </button>

        </div>

        <div class="conf-respaldo">

            <div class="conf-respaldo-icono">

                <i class="fa-solid fa-upload"></i>

            </div>

            <div class="conf-respaldo-info">

                <h4>Restaurar respaldo</h4>

                <p>
                    Recupera los datos desde
                    un archivo previamente exportado.
                </p>

            </div>

            <input type="file"
                id="archivoRespaldoCorrales"
                accept=".json,application/json"
                onchange="leerRespaldoCorrales(event)"
                hidden>

            <button class="conf-boton-secundario"
                onclick="document.getElementById(
                    'archivoRespaldoCorrales'
                ).click()">

                Seleccionar

            </button>

        </div>

        <div class="conf-respaldo conf-peligro">

            <div class="conf-respaldo-icono">

                <i class="fa-solid fa-rotate-left"></i>

            </div>

            <div class="conf-respaldo-info">

                <h4>Restablecer datos de la DEMO</h4>

                <p>
                    Elimina los registros locales
                    del proyecto y recupera
                    los valores iniciales.
                </p>

            </div>

            <button class="conf-boton-peligro"
                onclick="confirmarRestablecerCorrales()">

                Restablecer

            </button>

        </div>

        <div class="conf-aviso">

            Utiliza exclusivamente datos ficticios.
            Los respaldos pueden contener los PIN
            de demostración y otros registros locales.

            No deben contener credenciales reales
            ni información personal de clientes.

        </div>

    `;

}


// =====================================
// EXPORTAR RESPALDO
// =====================================

function exportarRespaldoCorrales() {

    const datos = {};

    obtenerClavesCorrales().forEach(clave => {

        datos[clave] = localStorage.getItem(clave);

    });

    const respaldo = {

        sistema: "Corrales Restaurant",

        version: 1,

        tipo: "DEMO_ACADEMICA",

        fecha: new Date().toISOString(),

        datos

    };

    const archivo = new Blob(

        [JSON.stringify(respaldo, null, 4)],

        { type: "application/json" }

    );

    const url = URL.createObjectURL(archivo);

    const enlace = document.createElement("a");

    enlace.href = url;

    enlace.download =
        "Corrales_Respaldo_" +
        fechaConfiguracion() +
        ".json";

    document.body.appendChild(enlace);

    enlace.click();

    enlace.remove();

    setTimeout(() => {

        URL.revokeObjectURL(url);

    }, 1000);

    mensajeInventario(
        "Respaldo generado correctamente."
    );

}


// =====================================
// VALIDAR RESPALDO
// =====================================

function validarRespaldoCorrales(respaldo) {

    if (!respaldo ||

        respaldo.sistema !== "Corrales Restaurant" ||

        respaldo.tipo !== "DEMO_ACADEMICA" ||

        respaldo.version !== 1 ||

        !respaldo.datos ||

        typeof respaldo.datos !== "object" ||

        Array.isArray(respaldo.datos)) {

        return false;

    }

    const claves = Object.keys(respaldo.datos);

    if (!claves.length) return false;

    return claves.every(clave =>

        clave.startsWith("corrales_") &&

        typeof respaldo.datos[clave] === "string"

    );

}


// =====================================
// RESTAURAR RESPALDO
// =====================================

async function leerRespaldoCorrales(event) {

    const archivo = event.target.files[0];

    if (!archivo) return;

    event.target.value = "";

    if (archivo.size > 10 * 1024 * 1024) {

        mensajeInventario(
            "El archivo de respaldo es demasiado grande."
        );

        return;

    }

    try {

        const contenido = await archivo.text();

        const respaldo = JSON.parse(contenido);

        if (!validarRespaldoCorrales(respaldo)) {

            throw new Error("Respaldo inválido");

        }

        abrirModalConfiguracion(

            "Restaurar respaldo",

            `

            <div class="conf-modal-body">

                <div class="conf-aviso">

                    Se reemplazarán los datos
                    actuales de Corrales Restaurant.

                    <br><br>

                    Archivo:

                    <strong>
                        ${textoSeguro(archivo.name)}
                    </strong>

                    <br>

                    Claves de almacenamiento:

                    ${Object.keys(respaldo.datos).length}

                    <br><br>

                    Exporta primero un respaldo
                    de tus datos actuales si deseas conservarlos.

                </div>

            </div>

            <div class="conf-modal-footer">

                <button class="conf-boton-secundario"
                    onclick="cerrarModalConfiguracion()">

                    Cancelar

                </button>

                <button class="conf-boton"
                    id="btnRestaurarCorrales">

                    Restaurar datos

                </button>

            </div>

        `);

        document.getElementById(
            "btnRestaurarCorrales"
        ).onclick = () => {

            restaurarRespaldoCorrales(respaldo);

        };

    } catch (error) {

        mensajeInventario(
            "El archivo no es un respaldo válido de Corrales Restaurant."
        );

    }

}

function restaurarRespaldoCorrales(respaldo) {

    if (!validarRespaldoCorrales(respaldo)) return;

    const anterior = {};

    obtenerClavesCorrales().forEach(clave => {

        anterior[clave] = localStorage.getItem(clave);

    });

    try {

        obtenerClavesCorrales().forEach(clave => {

            localStorage.removeItem(clave);

        });

        Object.entries(respaldo.datos)
            .forEach(([clave, valor]) => {

                localStorage.setItem(clave, valor);

            });

    } catch (error) {

        try {

            obtenerClavesCorrales().forEach(clave => {

                localStorage.removeItem(clave);

            });

            Object.entries(anterior)
                .forEach(([clave, valor]) => {

                    localStorage.setItem(clave, valor);

                });

        } catch (errorRecuperacion) {

            console.error(errorRecuperacion);

        }

        mensajeInventario(
            "No se pudo restaurar el respaldo. Revisa el almacenamiento."
        );

        return;

    }

    window.location.reload();

}


// =====================================
// RESTABLECER DATOS
// =====================================

function confirmarRestablecerCorrales() {

    abrirModalConfiguracion(

        "Restablecer datos de demostración",

        `

        <div class="conf-modal-body">

            <div class="conf-aviso">

                Esta acción eliminará los registros
                locales de inventario, compras,
                proveedores, recetas, pedidos,
                mermas, conteos, empleados,
                asistencia y configuración.

                <br><br>

                Exporta un respaldo antes
                de continuar.

            </div>

            <div class="conf-campo">

                <label>
                    Escribe RESTABLECER para confirmar.
                </label>

                <input id="confirmacionRestablecer"
                    autocomplete="off">

            </div>

            <div class="conf-error"
                id="errorConfiguracion">
            </div>

        </div>

        <div class="conf-modal-footer">

            <button class="conf-boton-secundario"
                onclick="cerrarModalConfiguracion()">

                Cancelar

            </button>

            <button class="conf-boton-peligro"
                onclick="restablecerDatosCorrales()">

                Restablecer datos

            </button>

        </div>

    `);

}

function restablecerDatosCorrales() {

    const confirmacion = document.getElementById(
        "confirmacionRestablecer"
    ).value.trim();

    if (confirmacion !== "RESTABLECER") {

        errorConfiguracion(
            "Escribe RESTABLECER para continuar."
        );

        return;

    }

    // Solo elimina los datos de nuestro proyecto.

    obtenerClavesCorrales().forEach(clave => {

        localStorage.removeItem(clave);

    });

    window.location.reload();

}

console.log(
    "Corrales Restaurant: configuración activa."
);
