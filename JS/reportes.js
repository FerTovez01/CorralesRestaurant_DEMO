
// =====================================
// REPORTES Y ESTADÍSTICAS
// CORRALES RESTAURANT
// =====================================

const COLORES_REPORTES = [
    "#761B13",
    "#C5A059",
    "#363636",
    "#D9C9AC",
    "#A65C4C",
    "#708C72",
    "#B9A17A"
];

const CATALOGO_REPORTES = [
    {
        id: "inventario",
        titulo: "Inventario y existencias",
        descripcion: "Existencias, costos y niveles mínimos.",
        icono: "fa-boxes-stacked"
    },
    {
        id: "compras",
        titulo: "Compras y proveedores",
        descripcion: "Adquisiciones y montos por proveedor.",
        icono: "fa-truck"
    },
    {
        id: "ventas",
        titulo: "Ventas y pedidos",
        descripcion: "Pedidos, canales, modalidades y montos.",
        icono: "fa-cart-shopping"
    },
    {
        id: "mermas",
        titulo: "Mermas y pérdidas",
        descripcion: "Pérdidas por insumo, motivo y turno.",
        icono: "fa-trash"
    },
    {
        id: "conteos",
        titulo: "Conteos y diferencias",
        descripcion: "Conciliaciones y faltantes de inventario.",
        icono: "fa-clipboard-check"
    },
    {
        id: "costos",
        titulo: "Costos y rentabilidad",
        descripcion: "Costos estimados y márgenes por platillo.",
        icono: "fa-chart-line"
    },
    {
        id: "asistencia",
        titulo: "Asistencia del personal",
        descripcion: "Entradas, salidas, atrasos y ausencias.",
        icono: "fa-users"
    }
];

let graficosReportes = {};

let reporteActual = null;

function numeroReporte(valor) {

    const n = Number(valor);

    return Number.isFinite(n) ? n : 0;

}

function fechaReporte(fecha = new Date()) {

    return fecha.getFullYear() + "-" +
        String(fecha.getMonth() + 1).padStart(2, "0") + "-" +
        String(fecha.getDate()).padStart(2, "0");

}

function fechaRegistroReporte(valor) {

    if (!valor) return "";

    if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) {

        return valor;

    }

    const fecha = new Date(valor);

    return Number.isNaN(fecha.getTime())
        ? ""
        : fechaReporte(fecha);

}

function monedaReporte(valor) {

    return "L " + numeroReporte(valor).toLocaleString(
        "es-HN",
        {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }
    );

}

function leerReporteLocal(clave) {

    try {

        const datos = JSON.parse(
            localStorage.getItem(clave) || "[]"
        );

        return Array.isArray(datos) ? datos : [];

    } catch (error) {

        return [];

    }

}

function obtenerDatosReportes() {

    return {

        inventario: typeof insumos !== "undefined"
            ? insumos
            : [],

        compras: leerReporteLocal("corrales_compras"),

        proveedores: leerReporteLocal("corrales_proveedores"),

        recetas: leerReporteLocal("corrales_recetas"),

        pedidos: leerReporteLocal("corrales_pedidos"),

        mermas: leerReporteLocal("corrales_mermas"),

        conteos: leerReporteLocal("corrales_conteos"),

        empleados: leerReporteLocal("corrales_empleados"),

        asistencia: leerReporteLocal("corrales_asistencia")

    };

}

function sumarReporte(lista, campo) {

    return lista.reduce(
        (total, elemento) =>
            total + numeroReporte(elemento[campo]),
        0
    );

}

function agruparReporte(lista, obtenerClave, obtenerValor) {

    const grupos = new Map();

    lista.forEach(elemento => {

        const clave = obtenerClave(elemento) || "Sin especificar";

        const valor = numeroReporte(
            obtenerValor(elemento)
        );

        grupos.set(
            clave,
            (grupos.get(clave) || 0) + valor
        );

    });

    return Array.from(grupos, ([nombre, valor]) => ({
        nombre,
        valor
    })).sort((a, b) => b.valor - a.valor);

}

function obtenerPeriodoReportes() {

    return {

        desde: document.getElementById("repDesde").value,

        hasta: document.getElementById("repHasta").value

    };

}

function fechaEnPeriodoReporte(fecha, periodo) {

    const valor = fechaRegistroReporte(fecha);

    return Boolean(valor) &&
        (!periodo.desde || valor >= periodo.desde) &&
        (!periodo.hasta || valor <= periodo.hasta);

}

function filtrarDatosReportes() {

    const datos = obtenerDatosReportes();

    const periodo = obtenerPeriodoReportes();

    return {

        ...datos,

        compras: datos.compras.filter(c =>
            fechaEnPeriodoReporte(c.fecha, periodo)
        ),

        pedidos: datos.pedidos.filter(p =>
            fechaEnPeriodoReporte(p.fechaRecepcion, periodo)
        ),

        ventas: datos.pedidos.filter(p =>
            p.estado === "Entregado" &&
            fechaEnPeriodoReporte(
                p.fechaEntrega || p.fechaRecepcion,
                periodo
            )
        ),

        mermas: datos.mermas.filter(m =>
            fechaEnPeriodoReporte(m.fecha, periodo)
        ),

        conteos: datos.conteos.filter(c =>
            fechaEnPeriodoReporte(c.fecha, periodo)
        ),

        asistencia: datos.asistencia.filter(a =>
            fechaEnPeriodoReporte(a.fecha, periodo)
        )

    };

}

function destruirGraficosReportes() {

    Object.values(graficosReportes).forEach(grafico => {

        grafico.destroy();

    });

    graficosReportes = {};

}

// =====================================
// PANTALLA PRINCIPAL
// =====================================

function renderizarReportes() {

    destruirGraficosReportes();

    const contenedor =
        document.getElementById("moduloDinamico");

    contenedor.innerHTML = `

        <div class="rep-encabezado">

            <div>

                <h1>Reportes y estadísticas</h1>

                <p>
                    Control y análisis de las
                    operaciones del restaurante.
                </p>

            </div>

            <div class="rep-botones">

                <button class="rep-boton-secundario"
                    onclick="imprimirResumenReportes()">

                    <i class="fa-solid fa-print"></i>
                    Imprimir

                </button>

                <button class="rep-boton"
                    onclick="exportarResumenReportes()">

                    <i class="fa-solid fa-download"></i>
                    Exportar resumen

                </button>

            </div>

        </div>

        <div class="rep-filtros">

            <div class="rep-campo">

                <label>Período</label>

                <select id="repPeriodo"
                    onchange="cambiarPeriodoReportes()">

                    <option value="hoy">Hoy</option>
                    <option value="semana">Últimos 7 días</option>
                    <option value="mes" selected>Este mes</option>
                    <option value="anio">Este año</option>
                    <option value="personalizado">Personalizado</option>

                </select>

            </div>

            <div class="rep-campo">

                <label>Fecha inicial</label>

                <input type="date"
                    id="repDesde"
                    max="${fechaReporte()}"
                    onchange="seleccionarPeriodoPersonalizado()">

            </div>

            <div class="rep-campo">

                <label>Fecha final</label>

                <input type="date"
                    id="repHasta"
                    max="${fechaReporte()}"
                    onchange="seleccionarPeriodoPersonalizado()">

            </div>

            <button class="rep-boton"
                onclick="actualizarReportes()">

                <i class="fa-solid fa-filter"></i>
                Aplicar filtros

            </button>

        </div>

        <div class="rep-error"
            id="errorReportes">
        </div>

        <div class="rep-indicadores"
            id="indicadoresReportes">
        </div>

        <article class="rep-panel">

            <h3>Comportamiento de ventas y compras</h3>

            <p class="rep-descripcion">
                Comparación de montos durante
                el período seleccionado.
            </p>

            <div class="rep-grafico rep-grafico-principal">

                <canvas id="graficoVentasCompras"></canvas>

            </div>

        </article>

        <div class="rep-grid">

            <article class="rep-panel">

                <h3>Pedidos por canal</h3>

                <p class="rep-descripcion">
                    Distribución de pedidos recibidos.
                </p>

                <div class="rep-grafico">

                    <canvas id="graficoCanalesReportes"></canvas>

                </div>

            </article>

            <article class="rep-panel">

                <h3>Platillos más vendidos</h3>

                <p class="rep-descripcion">
                    Cantidades de pedidos entregados.
                </p>

                <div class="rep-grafico">

                    <canvas id="graficoPlatillosReportes"></canvas>

                </div>

            </article>

            <article class="rep-panel">

                <h3>Pérdidas por mermas</h3>

                <p class="rep-descripcion">
                    Valor económico agrupado por motivo.
                </p>

                <div class="rep-grafico">

                    <canvas id="graficoMermasReportes"></canvas>

                </div>

            </article>

            <article class="rep-panel">

                <h3>Estado de pedidos</h3>

                <p class="rep-descripcion">
                    Distribución por estado actual.
                </p>

                <div class="rep-grafico">

                    <canvas id="graficoEstadosReportes"></canvas>

                </div>

            </article>

        </div>

        <article class="rep-panel">

            <h3>Reportes disponibles</h3>

            <p class="rep-descripcion">
                Consulta, imprime o exporta
                los reportes administrativos.
            </p>

            <div class="rep-listado">

                ${CATALOGO_REPORTES.map(r => `

                    <div class="rep-reporte">

                        <div class="rep-reporte-icono">

                            <i class="fa-solid ${r.icono}"></i>

                        </div>

                        <div class="rep-reporte-info">

                            <h4>${r.titulo}</h4>

                            <p>${r.descripcion}</p>

                        </div>

                        <button class="rep-accion"
                            title="Consultar reporte"
                            onclick="abrirReporteDetalle('${r.id}')">

                            <i class="fa-solid fa-eye"></i>

                        </button>

                        <button class="rep-accion"
                            title="Descargar CSV"
                            onclick="exportarReporteDetalle('${r.id}')">

                            <i class="fa-solid fa-download"></i>

                        </button>

                    </div>

                `).join("")}

            </div>

        </article>

        <div class="rep-aviso">

            <i class="fa-solid fa-circle-info"></i>

            Los indicadores se generan a partir
            de los datos locales de la demostración.
            No constituyen estados financieros oficiales.

        </div>

        <dialog class="rep-modal"
            id="modalReporte">
        </dialog>

    `;

    cambiarPeriodoReportes();

}


// =====================================
// FILTROS DE FECHAS
// =====================================

function cambiarPeriodoReportes() {

    const periodo = document.getElementById(
        "repPeriodo"
    ).value;

    const hoy = new Date();

    let desde = new Date(hoy);

    if (periodo === "personalizado") return;

    if (periodo === "semana") {

        desde.setDate(desde.getDate() - 6);

    } else if (periodo === "mes") {

        desde = new Date(
            hoy.getFullYear(),
            hoy.getMonth(),
            1
        );

    } else if (periodo === "anio") {

        desde = new Date(
            hoy.getFullYear(),
            0,
            1
        );

    }

    document.getElementById("repDesde").value =
        fechaReporte(desde);

    document.getElementById("repHasta").value =
        fechaReporte(hoy);

    if (typeof sincronizarCalendariosCR === "function") {

        sincronizarCalendariosCR();

    }

    actualizarReportes();

}

function seleccionarPeriodoPersonalizado() {

    document.getElementById("repPeriodo").value =
        "personalizado";

    if (typeof sincronizarSelectoresCR === "function") {

        sincronizarSelectoresCR();

    }

}

function validarPeriodoReportes() {

    const periodo = obtenerPeriodoReportes();

    const error = document.getElementById("errorReportes");

    error.classList.remove("visible");

    if (!periodo.desde || !periodo.hasta) {

        error.textContent =
            "Selecciona la fecha inicial y final.";

        error.classList.add("visible");

        return false;

    }

    if (periodo.desde > periodo.hasta) {

        error.textContent =
            "La fecha inicial no puede ser mayor que la final.";

        error.classList.add("visible");

        return false;

    }

    if (periodo.hasta > fechaReporte()) {

        error.textContent =
            "No se permiten fechas futuras.";

        error.classList.add("visible");

        return false;

    }

    return true;

}


// =====================================
// ACTUALIZAR REPORTES
// =====================================

function actualizarReportes() {

    if (!document.getElementById("indicadoresReportes")) {

        return;

    }

    if (!validarPeriodoReportes()) return;

    const datos = filtrarDatosReportes();

    actualizarIndicadoresReportes(datos);

    renderizarGraficosReportes(datos);

}

function actualizarIndicadoresReportes(datos) {

    const tarjetas = [

        {
            titulo: "Ventas registradas",
            valor: monedaReporte(
                sumarReporte(datos.ventas, "total")
            ),
            icono: "fa-wallet",
            detalle: "Pedidos entregados"
        },

        {
            titulo: "Compras realizadas",
            valor: monedaReporte(
                sumarReporte(datos.compras, "total")
            ),
            icono: "fa-cart-shopping",
            detalle: datos.compras.length + " registros"
        },

        {
            titulo: "Pérdidas por mermas",
            valor: monedaReporte(
                sumarReporte(datos.mermas, "total")
            ),
            icono: "fa-trash",
            detalle: datos.mermas.length + " incidencias"
        },

        {
            titulo: "Pedidos entregados",
            valor: datos.ventas.length,
            icono: "fa-clipboard-check",
            detalle: "Entregas del período"
        }

    ];

    document.getElementById(
        "indicadoresReportes"
    ).innerHTML = tarjetas.map(t => `

        <div class="rep-tarjeta">

            <div class="rep-icono">

                <i class="fa-solid ${t.icono}"></i>

            </div>

            <p>${t.titulo}</p>

            <h2>${t.valor}</h2>

            <small>${t.detalle}</small>

        </div>

    `).join("");

}

// =====================================
// GRÁFICOS ESTADÍSTICOS
// =====================================

function crearGraficoReporte(id, configuracion) {

    const canvas = document.getElementById(id);

    if (!canvas || typeof Chart === "undefined") return;

    if (graficosReportes[id]) {

        graficosReportes[id].destroy();

    }

    graficosReportes[id] = new Chart(
        canvas,
        configuracion
    );

}

function opcionesGraficoReporte(esMoneda = false) {

    return {

        responsive: true,

        maintainAspectRatio: false,

        plugins: {

            legend: {

                position: "bottom",

                labels: {

                    usePointStyle: true,

                    padding: 18,

                    font: {
                        size: 11
                    }

                }

            },

            tooltip: {

                callbacks: {

                    label: contexto => {

                        const valor = contexto.parsed;

                        const cantidad =
                            typeof valor === "number"
                                ? valor
                                : valor.y ?? valor.x ?? 0;

                        return contexto.dataset.label +
                            ": " +
                            (esMoneda
                                ? monedaReporte(cantidad)
                                : cantidad);

                    }

                }

            }

        }

    };

}

function renderizarGraficosReportes(datos) {

    destruirGraficosReportes();

    if (typeof Chart === "undefined") {

        document.querySelectorAll(".rep-grafico")
            .forEach(panel => {

                panel.innerHTML = `
                    <div class="rep-vacio">
                        <i class="fa-solid fa-chart-column"></i>
                        No se pudo cargar Chart.js.
                        Verifica la conexión a Internet.
                    </div>
                `;

            });

        return;

    }

    graficoVentasComprasReporte(datos);

    graficoCanalesReporte(datos);

    graficoPlatillosReporte(datos);

    graficoMermasReporte(datos);

    graficoEstadosReporte(datos);

}


// =====================================
// VENTAS Y COMPRAS
// =====================================

function graficoVentasComprasReporte(datos) {

    const periodo = obtenerPeriodoReportes();

    const inicio = new Date(
        periodo.desde + "T12:00:00"
    );

    const fin = new Date(
        periodo.hasta + "T12:00:00"
    );

    const dias = Math.round(
        (fin - inicio) / 86400000
    ) + 1;

    const mensual = dias > 31;

    const grupos = new Map();

    const cursor = new Date(inicio);

    if (mensual) cursor.setDate(1);

    while (cursor <= fin) {

        const clave = mensual
            ? fechaReporte(cursor).slice(0, 7)
            : fechaReporte(cursor);

        grupos.set(clave, {
            ventas: 0,
            compras: 0
        });

        if (mensual) {

            cursor.setMonth(cursor.getMonth() + 1);

        } else {

            cursor.setDate(cursor.getDate() + 1);

        }

    }

    function agregar(lista, campo, obtenerFecha) {

        lista.forEach(registro => {

            const fecha = fechaRegistroReporte(
                obtenerFecha(registro)
            );

            const clave = mensual
                ? fecha.slice(0, 7)
                : fecha;

            if (grupos.has(clave)) {

                grupos.get(clave)[campo] +=
                    numeroReporte(registro.total);

            }

        });

    }

    agregar(
        datos.ventas,
        "ventas",
        p => p.fechaEntrega || p.fechaRecepcion
    );

    agregar(
        datos.compras,
        "compras",
        c => c.fecha
    );

    const claves = Array.from(grupos.keys());

    const etiquetas = claves.map(clave => {

        if (mensual) {

            return new Date(
                clave + "-01T12:00:00"
            ).toLocaleDateString("es-HN", {
                month: "short",
                year: "numeric"
            });

        }

        return clave.slice(8, 10) +
            "/" + clave.slice(5, 7);

    });

    crearGraficoReporte(
        "graficoVentasCompras",
        {

            type: "bar",

            data: {

                labels: etiquetas,

                datasets: [

                    {
                        label: "Ventas",
                        data: claves.map(k =>
                            grupos.get(k).ventas
                        ),
                        backgroundColor: "#761B13",
                        borderRadius: 5
                    },

                    {
                        label: "Compras",
                        data: claves.map(k =>
                            grupos.get(k).compras
                        ),
                        backgroundColor: "#C5A059",
                        borderRadius: 5
                    }

                ]

            },

            options: {

                ...opcionesGraficoReporte(true),

                scales: {

                    y: {

                        beginAtZero: true,

                        ticks: {

                            callback: valor =>
                                "L " + valor.toLocaleString()

                        }

                    },

                    x: {

                        grid: {
                            display: false
                        }

                    }

                }

            }

        }
    );

}


// =====================================
// PEDIDOS POR CANAL
// =====================================

function graficoCanalesReporte(datos) {

    const grupos = agruparReporte(
        datos.pedidos,
        p => p.canal,
        () => 1
    );

    crearGraficoReporte(
        "graficoCanalesReportes",
        {

            type: "doughnut",

            data: {

                labels: grupos.length
                    ? grupos.map(g => g.nombre)
                    : ["Sin registros"],

                datasets: [{

                    label: "Pedidos",

                    data: grupos.length
                        ? grupos.map(g => g.valor)
                        : [1],

                    backgroundColor: grupos.length
                        ? COLORES_REPORTES
                        : ["#E8E5DF"],

                    borderWidth: 3,

                    borderColor: "#FFFFFF"

                }]

            },

            options: {

                ...opcionesGraficoReporte(),

                cutout: "68%",

                plugins: {

                    legend: {
                        position: "bottom"
                    },

                    tooltip: {
                        enabled: grupos.length > 0
                    }

                }

            }

        }
    );

}


// =====================================
// PLATILLOS MÁS VENDIDOS
// =====================================

function graficoPlatillosReporte(datos) {

    const platos = datos.ventas.flatMap(
        p => p.platos || []
    );

    const grupos = agruparReporte(
        platos,
        p => p.nombre,
        p => p.cantidad
    ).slice(0, 6);

    crearGraficoReporte(
        "graficoPlatillosReportes",
        {

            type: "bar",

            data: {

                labels: grupos.length
                    ? grupos.map(g => g.nombre)
                    : ["Sin registros"],

                datasets: [{

                    label: "Unidades vendidas",

                    data: grupos.length
                        ? grupos.map(g => g.valor)
                        : [0],

                    backgroundColor: "#761B13",

                    borderRadius: 5

                }]

            },

            options: {

                ...opcionesGraficoReporte(),

                indexAxis: "y",

                plugins: {

                    legend: {
                        display: false
                    }

                },

                scales: {

                    x: {

                        beginAtZero: true,

                        ticks: {
                            precision: 0
                        }

                    }

                }

            }

        }
    );

}


// =====================================
// MERMAS POR MOTIVO
// =====================================

function graficoMermasReporte(datos) {

    const grupos = agruparReporte(
        datos.mermas,
        m => m.motivo,
        m => m.total
    );

    crearGraficoReporte(
        "graficoMermasReportes",
        {

            type: "bar",

            data: {

                labels: grupos.length
                    ? grupos.map(g => g.nombre)
                    : ["Sin registros"],

                datasets: [{

                    label: "Pérdidas",

                    data: grupos.length
                        ? grupos.map(g => g.valor)
                        : [0],

                    backgroundColor: "#C5A059",

                    borderRadius: 5

                }]

            },

            options: {

                ...opcionesGraficoReporte(true),

                scales: {

                    y: {
                        beginAtZero: true
                    }

                }

            }

        }
    );

}


// =====================================
// ESTADOS DE PEDIDOS
// =====================================

function graficoEstadosReporte(datos) {

    const grupos = agruparReporte(
        datos.pedidos,
        p => p.estado,
        () => 1
    );

    crearGraficoReporte(
        "graficoEstadosReportes",
        {

            type: "doughnut",

            data: {

                labels: grupos.length
                    ? grupos.map(g => g.nombre)
                    : ["Sin registros"],

                datasets: [{

                    label: "Pedidos",

                    data: grupos.length
                        ? grupos.map(g => g.valor)
                        : [1],

                    backgroundColor: grupos.length
                        ? COLORES_REPORTES
                        : ["#E8E5DF"],

                    borderColor: "#FFFFFF",

                    borderWidth: 3

                }]

            },

            options: {

                ...opcionesGraficoReporte(),

                cutout: "65%",

                plugins: {

                    legend: {
                        position: "bottom"
                    },

                    tooltip: {
                        enabled: grupos.length > 0
                    }

                }

            }

        }
    );

}

// =====================================
// GENERACIÓN DE REPORTES DETALLADOS
// =====================================

function generarDatosReporte(tipo) {

    const datos = filtrarDatosReportes();

    let columnas = [];

    let filas = [];

    let resumen = [];

    let nota = "";

    switch (tipo) {

        // INVENTARIO

        case "inventario": {

            const lista = datos.inventario.filter(
                i => i.activo
            );

            columnas = [
                "Insumo",
                "Unidad",
                "Existencia",
                "Mínimo",
                "Costo unitario",
                "Valor inventario",
                "Estado"
            ];

            filas = lista.map(i => [

                i.nombre,

                i.unidad,

                i.existencia,

                i.minimo,

                monedaReporte(i.costo),

                monedaReporte(
                    i.existencia * i.costo
                ),

                i.existencia <= 0
                    ? "Agotado"
                    : i.existencia <= i.minimo
                        ? "Stock bajo"
                        : "Disponible"

            ]);

            resumen = [

                ["Insumos activos", lista.length],

                [
                    "Stock bajo o agotado",
                    lista.filter(i =>
                        i.existencia <= i.minimo
                    ).length
                ],

                [
                    "Valor de inventario",
                    monedaReporte(
                        lista.reduce(
                            (t, i) =>
                                t + i.existencia * i.costo,
                            0
                        )
                    )
                ]

            ];

            nota =
                "Este reporte muestra las existencias actuales, " +
                "no una reconstrucción histórica por fechas.";

            break;

        }

        // COMPRAS

        case "compras": {

            columnas = [
                "Código",
                "Fecha",
                "Proveedor",
                "Insumo",
                "Cantidad",
                "Unidad",
                "Costo unitario",
                "Total"
            ];

            filas = datos.compras.map(c => [

                "COM-" + String(c.id).padStart(3, "0"),

                c.fecha,

                c.proveedor,

                c.insumo,

                c.cantidad,

                c.unidad,

                monedaReporte(c.costoUnitario),

                monedaReporte(c.total)

            ]);

            resumen = [

                ["Compras registradas", datos.compras.length],

                [
                    "Proveedores utilizados",
                    new Set(
                        datos.compras.map(c => c.proveedorId)
                    ).size
                ],

                [
                    "Total de compras",
                    monedaReporte(
                        sumarReporte(datos.compras, "total")
                    )
                ]

            ];

            break;

        }

        // VENTAS Y PEDIDOS

        case "ventas": {

            columnas = [
                "Código",
                "Fecha recepción",
                "Canal",
                "Modalidad",
                "Estado",
                "Cobrado",
                "Total"
            ];

            filas = datos.pedidos.map(p => [

                p.codigo,

                fechaRegistroReporte(p.fechaRecepcion),

                p.canal,

                p.modalidad,

                p.estado,

                p.cobrado ? "Sí" : "No",

                monedaReporte(p.total)

            ]);

            resumen = [

                ["Pedidos recibidos", datos.pedidos.length],

                ["Entregados en el período", datos.ventas.length],

                [
                    "Monto de entregados",
                    monedaReporte(
                        sumarReporte(datos.ventas, "total")
                    )
                ]

            ];

            nota =
                "La tabla se filtra por fecha de recepción. " +
                "Los indicadores de entregas utilizan la fecha " +
                "de entrega. Los montos no representan " +
                "necesariamente ingresos cobrados.";

            break;

        }

        // MERMAS

        case "mermas": {

            columnas = [
                "Código",
                "Fecha",
                "Insumo",
                "Cantidad",
                "Unidad",
                "Motivo",
                "Turno",
                "Responsable",
                "Pérdida"
            ];

            filas = datos.mermas.map(m => [

                "MER-" + String(m.id).padStart(4, "0"),

                m.fecha,

                m.insumo,

                m.cantidad,

                m.unidad,

                m.motivo,

                m.turno,

                m.responsable,

                monedaReporte(m.total)

            ]);

            resumen = [

                ["Mermas registradas", datos.mermas.length],

                [
                    "Insumos afectados",
                    new Set(
                        datos.mermas.map(m => m.insumoId)
                    ).size
                ],

                [
                    "Pérdida económica",
                    monedaReporte(
                        sumarReporte(datos.mermas, "total")
                    )
                ]

            ];

            break;

        }

        // CONTEOS

        case "conteos": {

            columnas = [
                "Código",
                "Fecha",
                "Turno",
                "Saliente",
                "Entrante",
                "Insumos con diferencias",
                "Estado",
                "Faltantes"
            ];

            filas = datos.conteos.map(c => [

                "CON-" + String(c.id).padStart(3, "0"),

                c.fecha,

                c.turno,

                c.saliente,

                c.entrante,

                c.diferentes,

                c.estado,

                c.estado === "Pendiente"
                    ? "—"
                    : monedaReporte(c.valorFaltantes)

            ]);

            resumen = [

                [
                    "Conciliados",
                    datos.conteos.filter(c =>
                        c.estado === "Conciliado"
                    ).length
                ],

                [
                    "Con diferencias",
                    datos.conteos.filter(c =>
                        c.estado === "Con diferencias"
                    ).length
                ],

                [
                    "Valor de faltantes",
                    monedaReporte(
                        sumarReporte(
                            datos.conteos.filter(c =>
                                c.estado !== "Pendiente"
                            ),
                            "valorFaltantes"
                        )
                    )
                ]

            ];

            nota =
                "Los faltantes detectados no generan " +
                "ajustes automáticos de inventario.";

            break;

        }

        // COSTOS Y RENTABILIDAD

        case "costos": {

            const recetasActivas = datos.recetas.filter(
                r => r.activo !== false
            );

            const calculos = recetasActivas.map(r => {

                const ingredientes = r.ingredientes || [];

                const precio = numeroReporte(r.precio);

                const costoCompleto =
                    ingredientes.length > 0 &&
                    ingredientes.every(i =>
                        datos.inventario.some(x =>
                            Number(x.id) === Number(i.insumoId)
                        )
                    );

                const costo = ingredientes.reduce(
                    (total, ingrediente) => {

                        const insumo = datos.inventario.find(
                            i => Number(i.id) ===
                                Number(ingrediente.insumoId)
                        );

                        return total +
                            numeroReporte(ingrediente.cantidad) *
                            numeroReporte(insumo?.costo);

                    },
                    0
                );

                const margen = precio - costo;

                const porcentaje = precio > 0
                    ? margen / precio * 100
                    : 0;

                return {

                    nombre: r.nombre,

                    categoria: r.categoria,

                    precio,

                    costo,

                    margen,

                    porcentaje,

                    costoCompleto

                };

            });

            columnas = [
                "Platillo",
                "Categoría",
                "Precio de venta",
                "Costo ingredientes",
                "Margen estimado",
                "Margen %"
            ];

            filas = calculos.map(r => [

                r.nombre,

                r.categoria,

                monedaReporte(r.precio),

                r.costoCompleto
                    ? monedaReporte(r.costo)
                    : "Incompleto",

                r.costoCompleto
                    ? monedaReporte(r.margen)
                    : "—",

                r.costoCompleto && r.precio > 0
                    ? r.porcentaje.toFixed(2) + "%"
                    : "—"

            ]);

            const completos = calculos.filter(
                r => r.costoCompleto && r.precio > 0
            );

            const margenPromedio = completos.length
                ? sumarReporte(completos, "porcentaje") /
                    completos.length
                : 0;

            resumen = [

                ["Platillos activos", calculos.length],

                [
                    "Margen positivo",
                    completos.filter(r => r.margen > 0).length
                ],

                [
                    "Margen promedio",
                    completos.length
                        ? margenPromedio.toFixed(2) + "%"
                        : "Sin datos"
                ]

            ];

            nota =
                "Costos estimados con precios actuales " +
                "de inventario. Se supone que las cantidades " +
                "de las recetas utilizan las unidades del insumo. " +
                "No incluye salarios, alquiler, servicios, " +
                "impuestos ni otros gastos operativos. " +
                "No representa utilidad neta.";

            break;

        }

        // ASISTENCIA

        case "asistencia": {

            columnas = [
                "Fecha",
                "Empleado",
                "Turno",
                "Entrada",
                "Salida",
                "Atraso",
                "Estado"
            ];

            let registros = [];

            const periodo = obtenerPeriodoReportes();

            if (typeof obtenerFilasAsistencia === "function") {

                const cursor = new Date(
                    periodo.desde + "T12:00:00"
                );

                const fin = new Date(
                    periodo.hasta + "T12:00:00"
                );

                while (cursor <= fin) {

                    const fecha = fechaReporte(cursor);

                    obtenerFilasAsistencia(fecha)
                        .forEach(a => {

                            registros.push({
                                ...a,
                                fecha
                            });

                        });

                    cursor.setDate(cursor.getDate() + 1);

                }

            } else {

                registros = datos.asistencia.map(a => ({

                    ...a,

                    nombre: datos.empleados.find(
                        e => e.id === a.empleadoId
                    )?.nombre || "Empleado"

                }));

            }

            filas = registros.map(a => [

                a.fecha,

                a.nombre,

                a.turno,

                a.entrada || "—",

                a.salida || "—",

                (a.atraso || 0) + " min",

                a.estado

            ]);

            resumen = [

                [
                    "Entradas registradas",
                    registros.filter(a => a.entrada).length
                ],

                [
                    "Atrasos",
                    registros.filter(a =>
                        a.estado === "Atraso"
                    ).length
                ],

                [
                    "Ausencias",
                    registros.filter(a =>
                        a.estado === "Ausente"
                    ).length
                ]

            ];

            nota =
                "Las ausencias se estiman con los horarios " +
                "actuales. La DEMO no conserva versiones " +
                "históricas de las asignaciones laborales.";

            break;

        }

    }

    const configuracion = CATALOGO_REPORTES.find(
        r => r.id === tipo
    );

    return {

        tipo,

        titulo: configuracion?.titulo || "Reporte",

        columnas,

        filas,

        resumen,

        nota

    };

}


// =====================================
// VISUALIZACIÓN DE REPORTES
// =====================================

function tablaHTMLReporte(reporte) {

    return `

        <div class="tabla-contenedor">

            <table class="rep-tabla">

                <thead>

                    <tr>

                        ${reporte.columnas.map(c => `
                            <th>${textoSeguro(c)}</th>
                        `).join("")}

                    </tr>

                </thead>

                <tbody>

                    ${reporte.filas.length

                        ? reporte.filas.map(fila => `

                            <tr>

                                ${fila.map(valor => `

                                    <td>
                                        ${textoSeguro(
                                            String(valor ?? "—")
                                        )}
                                    </td>

                                `).join("")}

                            </tr>

                        `).join("")

                        : `

                            <tr>

                                <td class="rep-vacio"
                                    colspan="${reporte.columnas.length}">

                                    <i class="fa-solid fa-folder-open"></i>

                                    No existen registros disponibles.

                                </td>

                            </tr>

                        `

                    }

                </tbody>

            </table>

        </div>

    `;

}

function resumenHTMLReporte(reporte) {

    return `

        <div class="rep-resumen">

            ${reporte.resumen.map(r => `

                <div>

                    <p>${textoSeguro(String(r[0]))}</p>

                    <h3>${textoSeguro(String(r[1]))}</h3>

                </div>

            `).join("")}

        </div>

    `;

}

function abrirReporteDetalle(tipo) {

    if (!validarPeriodoReportes()) return;

    reporteActual = generarDatosReporte(tipo);

    const periodo = obtenerPeriodoReportes();

    const modal = document.getElementById("modalReporte");

    modal.innerHTML = `

        <div class="rep-modal-header">

            <h2>${textoSeguro(reporteActual.titulo)}</h2>

            <button class="rep-cerrar"
                onclick="cerrarReporteDetalle()">

                <i class="fa-solid fa-xmark"></i>

            </button>

        </div>

        <div class="rep-modal-body">

            <p class="rep-descripcion">

                Período seleccionado:
                ${periodo.desde} al ${periodo.hasta}

            </p>

            ${resumenHTMLReporte(reporteActual)}

            ${reporteActual.nota ? `

                <div class="rep-aviso">

                    <i class="fa-solid fa-circle-info"></i>

                    ${textoSeguro(reporteActual.nota)}

                </div>

            ` : ""}

            ${tablaHTMLReporte(reporteActual)}

        </div>

        <div class="rep-modal-footer">

            <button class="rep-boton-secundario"
                onclick="cerrarReporteDetalle()">

                Cerrar

            </button>

            <button class="rep-boton-secundario"
                onclick="imprimirReporteDetalle()">

                <i class="fa-solid fa-print"></i>

                Imprimir

            </button>

            <button class="rep-boton"
                onclick="descargarReporteActual()">

                <i class="fa-solid fa-download"></i>

                Exportar CSV

            </button>

        </div>

    `;

    if (!modal.open) modal.showModal();

}

function cerrarReporteDetalle() {

    document.getElementById("modalReporte").close();

}

// =====================================
// EXPORTACIÓN CSV
// =====================================

function escaparCSVReporte(valor) {

    let texto = String(valor ?? "");

    // Evita interpretar textos como fórmulas en Excel.

    if (/^[\s]*[=+\-@]/.test(texto)) {

        texto = "'" + texto;

    }

    return '"' + texto.replace(/"/g, '""') + '"';

}

function descargarCSVReporte(nombre, columnas, filas) {

    const contenido = [

        columnas,

        ...filas

    ].map(fila =>

        fila.map(escaparCSVReporte).join(";")

    ).join("\r\n");

    const archivo = new Blob(
        ["\uFEFF", contenido],
        {
            type: "text/csv;charset=utf-8;"
        }
    );

    const url = URL.createObjectURL(archivo);

    const enlace = document.createElement("a");

    enlace.href = url;

    enlace.download = nombre + ".csv";

    document.body.appendChild(enlace);

    enlace.click();

    enlace.remove();

    setTimeout(() => {

        URL.revokeObjectURL(url);

    }, 1000);

}

function exportarReporteDetalle(tipo) {

    if (!validarPeriodoReportes()) return;

    const reporte = generarDatosReporte(tipo);

    descargarCSVReporte(

        "Corrales_" + tipo + "_" + fechaReporte(),

        reporte.columnas,

        reporte.filas

    );

}

function descargarReporteActual() {

    if (!reporteActual) return;

    descargarCSVReporte(

        "Corrales_" + reporteActual.tipo +
            "_" + fechaReporte(),

        reporteActual.columnas,

        reporteActual.filas

    );

}


// =====================================
// RESUMEN GENERAL
// =====================================

function generarResumenGeneralReporte() {

    const datos = filtrarDatosReportes();

    const periodo = obtenerPeriodoReportes();

    return {

        titulo: "Resumen general de operaciones",

        columnas: [
            "Indicador",
            "Valor"
        ],

        filas: [

            ["Fecha inicial", periodo.desde],

            ["Fecha final", periodo.hasta],

            [
                "Monto de pedidos entregados",
                monedaReporte(
                    sumarReporte(datos.ventas, "total")
                )
            ],

            [
                "Compras realizadas",
                monedaReporte(
                    sumarReporte(datos.compras, "total")
                )
            ],

            [
                "Pérdidas por mermas",
                monedaReporte(
                    sumarReporte(datos.mermas, "total")
                )
            ],

            [
                "Pedidos recibidos",
                datos.pedidos.length
            ],

            [
                "Pedidos entregados",
                datos.ventas.length
            ],

            [
                "Pedidos cancelados",
                datos.pedidos.filter(p =>
                    p.estado === "Cancelado"
                ).length
            ],

            [
                "Compras registradas",
                datos.compras.length
            ],

            [
                "Mermas registradas",
                datos.mermas.length
            ],

            [
                "Conteos realizados",
                datos.conteos.filter(c =>
                    c.estado !== "Pendiente"
                ).length
            ],

            [
                "Conteos pendientes",
                datos.conteos.filter(c =>
                    c.estado === "Pendiente"
                ).length
            ],

            [
                "Insumos activos actuales",
                datos.inventario.filter(i =>
                    i.activo
                ).length
            ],

            [
                "Empleados activos actuales",
                datos.empleados.filter(e =>
                    e.activo
                ).length
            ]

        ],

        resumen: [],

        nota:
            "Información generada por la DEMO académica. " +
            "No constituye un estado financiero oficial."

    };

}

function exportarResumenReportes() {

    if (!validarPeriodoReportes()) return;

    const reporte = generarResumenGeneralReporte();

    descargarCSVReporte(

        "Corrales_Resumen_" + fechaReporte(),

        reporte.columnas,

        reporte.filas

    );

}


// =====================================
// IMPRESIÓN DE REPORTES
// =====================================

function imprimirDocumentoReporte(reporte) {

    const periodo = obtenerPeriodoReportes();

    const ventana = window.open(
        "",
        "_blank",
        "width=1100,height=800"
    );

    if (!ventana) {

        mensajeInventario(
            "Permite las ventanas emergentes para imprimir."
        );

        return;

    }

    const logo = new URL(
        "image/logo.png",
        window.location.href
    ).href;

    ventana.document.write(`

        <!DOCTYPE html>

        <html lang="es">

        <head>

            <meta charset="UTF-8">

            <title>
                ${textoSeguro(reporte.titulo)}
            </title>

            <style>

                * {
                    box-sizing: border-box;
                }

                body {
                    font-family: Arial, sans-serif;
                    color: #333;
                    margin: 35px;
                    font-size: 12px;
                }

                header {
                    display: flex;
                    align-items: center;
                    gap: 25px;
                    padding-bottom: 20px;
                    border-bottom: 3px solid #C5A059;
                    margin-bottom: 25px;
                }

                .logo {
                    width: 110px;
                    height: 90px;
                    object-fit: contain;
                    background: #000;
                    border-radius: 8px;
                    padding: 8px;
                }

                h1 {
                    color: #761B13;
                    font-size: 24px;
                    margin: 0 0 8px;
                }

                h2 {
                    color: #761B13;
                    font-size: 19px;
                }

                .rep-resumen {
                    display: flex;
                    gap: 20px;
                    padding: 15px;
                    background: #F8F5ED;
                    margin-bottom: 20px;
                }

                .rep-resumen div {
                    flex: 1;
                }

                .rep-resumen h3 {
                    color: #761B13;
                    margin: 5px 0;
                }

                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-top: 20px;
                }

                th {
                    background: #761B13;
                    color: white;
                    text-align: left;
                }

                td, th {
                    padding: 10px;
                    border: 1px solid #DDD;
                    font-size: 10px;
                    overflow-wrap: anywhere;
                }

                tr:nth-child(even) {
                    background: #F8F5ED;
                }

                tr {
                    break-inside: avoid;
                }

                thead {
                    display: table-header-group;
                }

                .nota {
                    background: #F8F5ED;
                    border-left: 4px solid #C5A059;
                    padding: 12px;
                    line-height: 1.6;
                    margin-top: 20px;
                }

                footer {
                    margin-top: 30px;
                    border-top: 1px solid #C5A059;
                    padding-top: 15px;
                    color: #777;
                    text-align: center;
                    font-size: 10px;
                }

                @page {
                    size: A4 landscape;
                    margin: 12mm;
                }

                @media print {

                    body {
                        margin: 0;
                        -webkit-print-color-adjust: exact;
                        print-color-adjust: exact;
                    }

                }

            </style>

        </head>

        <body>

            <header>

                <img class="logo"
                    src="${textoSeguro(logo)}"
                    alt="Corrales Restaurant">

                <div>

                    <h1>CORRALES RESTAURANT</h1>

                    <p>Sistema de información administrativo</p>

                    <p>Reporte de operaciones</p>

                </div>

            </header>

            <h2>${textoSeguro(reporte.titulo)}</h2>

            <p>

                <strong>Período:</strong>

                ${periodo.desde} al ${periodo.hasta}

            </p>

            <p>

                <strong>Fecha de generación:</strong>

                ${fechaReporte()}

            </p>

            ${reporte.resumen.length
                ? resumenHTMLReporte(reporte)
                : ""}

            ${tablaHTMLReporte(reporte)}

            ${reporte.nota ? `

                <div class="nota">

                    ${textoSeguro(reporte.nota)}

                </div>

            ` : ""}

            <footer>

                CORRALES RESTAURANT |
                DEMO ACADÉMICA |
                Documento generado por el sistema

            </footer>

        </body>

        </html>

    `);

    ventana.document.close();

    ventana.addEventListener("load", () => {

        ventana.focus();

        ventana.print();

    }, { once: true });

}

function imprimirReporteDetalle() {

    if (!reporteActual) return;

    imprimirDocumentoReporte(reporteActual);

}

function imprimirResumenReportes() {

    if (!validarPeriodoReportes()) return;

    imprimirDocumentoReporte(
        generarResumenGeneralReporte()
    );

}

console.log(
    "Corrales Restaurant: módulo de reportes activo."
);
