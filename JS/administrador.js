
// ====================================
// CONTROL DEL SIDEBAR
// ====================================

const sidebar = document.getElementById("sidebar");
const contenido = document.getElementById("contenido");
const toggleSidebar = document.getElementById("toggleSidebar");

function cambiarSidebar() {

    const reducido = sidebar.classList.toggle("oculto");

    contenido.classList.toggle("expandido", reducido);

    toggleSidebar.setAttribute(
        "aria-expanded",
        String(!reducido)
    );

    toggleSidebar.title = reducido
        ? "Expandir menú"
        : "Contraer menú";

    localStorage.setItem(
        "corrales_sidebar",
        reducido ? "reducido" : "expandido"
    );

}

toggleSidebar.addEventListener("click", cambiarSidebar);


// ====================================
// FECHA ACTUAL
// ====================================

const fecha = new Date();

document.getElementById("fechaActual").textContent =
    fecha.toLocaleDateString("es-HN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });


// ====================================
// INFORMACIÓN DE LOS MÓDULOS
// ====================================

const modulos = {

    inventario: {
        titulo: "Gestión de inventario",
        descripcion: "Control de existencias, insumos y puntos de reorden."
    },

    compras: {
        titulo: "Gestión de compras",
        descripcion: "Registro de compras y entradas de insumos."
    },

    proveedores: {
        titulo: "Gestión de proveedores",
        descripcion: "Administración de proveedores e historial de compras."
    },

    recetas: {
        titulo: "Recetas y costos",
        descripcion: "Recetas estándar, costos y márgenes por plato."
    },

    pedidos: {
        titulo: "Gestión de pedidos",
        descripcion: "Consulta de pedidos y sus estados."
    },

    mermas: {
        titulo: "Gestión de mermas",
        descripcion: "Consulta de desperdicios por insumo, motivo y turno."
    },

    conteos: {
        titulo: "Conteos de turno",
        descripcion: "Conciliación de existencias esperadas y cantidades contadas."
    },

    empleados: {
        titulo: "Gestión de empleados",
        descripcion: "Administración de personal, turnos y asistencia."
    },

    reportes: {
        titulo: "Reportes administrativos",
        descripcion: "Indicadores, ventas, inventario, costos y mermas."
    },

    configuracion: {
        titulo: "Configuración",
        descripcion: "Horario de atención, zonas de entrega y catálogo digital."
    }

};


// ====================================
// NAVEGACIÓN ENTRE MÓDULOS
// ====================================

const botones = document.querySelectorAll(".menu-item");

function mostrarModulo(nombre) {

    if (nombre !== "reportes" &&
    typeof destruirGraficosReportes === "function") {

    destruirGraficosReportes();

}

    if (nombre !== "inicio" && !modulos[nombre]) {
        console.warn("Módulo no reconocido:", nombre);
        return;
    }

    botones.forEach(boton => {

        boton.classList.toggle(
            "activo",
            boton.dataset.modulo === nombre
        );

    });

    document.querySelectorAll(".modulo")
        .forEach(modulo => {

            modulo.classList.remove("visible");

        });

    const tituloPagina =
        document.getElementById("tituloPagina");

    const moduloDinamico =
        document.getElementById("moduloDinamico");


    // ====================================
    // INICIO
    // ====================================

    if (nombre === "inicio") {

        document.getElementById("inicio")
            .classList.add("visible");

        tituloPagina.textContent =
            "Panel administrativo";


    // ====================================
    // INVENTARIO
    // ====================================

    } else if (nombre === "inventario") {

        tituloPagina.textContent =
            "Gestión de inventario";

        moduloDinamico.classList.add("visible");

        renderizarInventario();


    // ====================================
    // COMPRAS
    // ====================================

    } else if (nombre === "compras") {

        tituloPagina.textContent =
            "Gestión de compras";

        moduloDinamico.classList.add("visible");

        renderizarCompras();


    // ====================================
    // PROVEEDORES
    // ====================================

    } else if (nombre === "proveedores") {

        tituloPagina.textContent =
            "Gestión de proveedores";

        moduloDinamico.classList.add("visible");

        renderizarProveedores();


    // ====================================
    // RECETAS Y COSTOS
    // ====================================

    } else if (nombre === "recetas") {

        tituloPagina.textContent =
            "Recetas y costos";

        moduloDinamico.classList.add("visible");

        renderizarRecetas();


    // ====================================
    // PEDIDOS
    // ====================================

    } else if (nombre === "pedidos") {

        tituloPagina.textContent =
            "Gestión de pedidos";

        moduloDinamico.classList.add("visible");

        renderizarPedidos();


    // ====================================
    // MERMAS
    // ====================================

    } else if (nombre === "mermas") {

        tituloPagina.textContent =
            "Gestión de mermas";

        moduloDinamico.classList.add("visible");

        renderizarMermas();


    // ====================================
    // MÓDULOS PENDIENTES
    // ====================================

    } else if (nombre === "conteos") {

        tituloPagina.textContent =
            "Conteos de turno";

        moduloDinamico.classList.add("visible");

        renderizarConteos();

        
} else if (nombre === "empleados") {

    tituloPagina.textContent =
        "Gestión de empleados";

    moduloDinamico.classList.add("visible");

    renderizarEmpleados();


    } else if (nombre === "reportes") {

    tituloPagina.textContent =
        "Reportes y estadísticas";

    moduloDinamico.classList.add("visible");

    renderizarReportes();

    } else if (nombre === "configuracion") {

    tituloPagina.textContent =
        "Configuración del sistema";

    moduloDinamico.classList.add("visible");

    renderizarConfiguracion();


    } else {

        const datos = modulos[nombre];

        tituloPagina.textContent = datos.titulo;

        moduloDinamico.innerHTML = `

            <div class="bienvenida">

                <h1>${datos.titulo}</h1>

                <p>${datos.descripcion}</p>

            </div>

            <article class="panel">

                <h3>${datos.titulo}</h3>

                <p>
                    Módulo pendiente de implementación.
                </p>

            </article>

        `;

        moduloDinamico.classList.add("visible");

    }


    // Adaptación para pantallas pequeñas

    if (window.innerWidth <= 768) {

        sidebar.classList.add("oculto");

        contenido.classList.add("expandido");

        toggleSidebar.setAttribute(
            "aria-expanded",
            "false"
        );

        toggleSidebar.title = "Expandir menú";

    }

}


// ====================================
// EVENTOS DEL MENÚ LATERAL
// ====================================

botones.forEach(boton => {

    boton.addEventListener("click", function () {

        mostrarModulo(this.dataset.modulo);

    });

});


// ====================================
// BOTÓN VER INVENTARIO
// ====================================

document.getElementById("verInventario")
    .addEventListener("click", function () {

        mostrarModulo("inventario");

    });


// ====================================
// PANEL DE NOTIFICACIONES
// ====================================

const btnNotificaciones =
    document.getElementById("btnNotificaciones");

const panelNotificaciones =
    document.getElementById("panelNotificaciones");

const cerrarNotificaciones =
    document.getElementById("cerrarNotificaciones");

const contadorNotificaciones =
    document.getElementById("contadorNotificaciones");

const marcarLeidas =
    document.getElementById("marcarLeidas");


// ====================================
// CERRAR PANEL DE NOTIFICACIONES
// ====================================

function cerrarPanelNotificaciones() {

    panelNotificaciones.classList.remove("abierto");

    btnNotificaciones.setAttribute(
        "aria-expanded",
        "false"
    );

}


// ====================================
// ABRIR Y CERRAR NOTIFICACIONES
// ====================================

btnNotificaciones.addEventListener("click", function () {

    const abierto =
        panelNotificaciones.classList.toggle("abierto");

    btnNotificaciones.setAttribute(
        "aria-expanded",
        String(abierto)
    );

});


// Cerrar con el botón X

cerrarNotificaciones.addEventListener(
    "click",
    cerrarPanelNotificaciones
);


// Cerrar al presionar fuera del panel

document.addEventListener("click", function (event) {

    if (
        !panelNotificaciones.contains(event.target) &&
        !btnNotificaciones.contains(event.target)
    ) {

        cerrarPanelNotificaciones();

    }

});


// Cerrar al presionar Escape

document.addEventListener("keydown", function (event) {

    if (event.key === "Escape") {

        cerrarPanelNotificaciones();

    }

});


// ====================================
// MARCAR NOTIFICACIONES COMO LEÍDAS
// ====================================

marcarLeidas.addEventListener("click", function () {

    marcarAlertasInventarioLeidas();

});


// ====================================
// IR DIRECTAMENTE A INVENTARIO
// ====================================

document.getElementById("irInventario")
    .addEventListener("click", function () {

        mostrarModulo("inventario");

        cerrarPanelNotificaciones();

    });


// ====================================
// ACTUALIZAR ALERTAS DE INVENTARIO
// ====================================

actualizarAlertasInventario();


// ====================================
// RECUPERAR ESTADO DEL SIDEBAR
// ====================================

const estadoSidebar = localStorage.getItem(
    "corrales_sidebar"
);

if (estadoSidebar === "reducido") {

    sidebar.classList.add("oculto");

    contenido.classList.add("expandido");

} else if (estadoSidebar === "expandido") {

    sidebar.classList.remove("oculto");

    contenido.classList.remove("expandido");

}

const sidebarReducido =
    sidebar.classList.contains("oculto");

toggleSidebar.setAttribute(
    "aria-expanded",
    String(!sidebarReducido)
);

toggleSidebar.title = sidebarReducido
    ? "Expandir menú"
    : "Contraer menú";


// ====================================
// NOMBRE AL PASAR SOBRE LOS ICONOS
// ====================================

document.querySelectorAll(".sidebar .menu-item")
    .forEach(item => {

        item.title = item.textContent.trim();

    });


// ====================================
// SISTEMA INICIALIZADO
// ====================================

console.log(
    "Corrales Restaurant: panel administrativo inicializado."
);
