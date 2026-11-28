
const MENU_CORRALES = [

    // ==========================
    // TACOS DORADOS
    // ==========================

    {
        id: 101,
        nombre: "Orden de 2 tacos de pollo",
        categoria: "Tacos",
        descripcion: "Dos tacos dorados rellenos de pollo.",
        precio: 160,
        foto: "image/platos/tacos.jpeg",
        tiempo: 15,
        activo: true
    },
    {
        id: 102,
        nombre: "Orden de 2 tacos de res",
        categoria: "Tacos",
        descripcion: "Dos tacos dorados rellenos de carne de res.",
        precio: 160,
        foto: "image/platos/tacos.jpeg",
        tiempo: 15,
        activo: true
    },
    {
        id: 103,
        nombre: "Orden de 2 tacos mixtos",
        categoria: "Tacos",
        descripcion: "Dos tacos dorados mixtos.",
        precio: 160,
        foto: "image/platos/tacos.jpeg",
        tiempo: 15,
        activo: true
    },

    // ==========================
    // PUPUSAS
    // ==========================

    {
        id: 104,
        nombre: "Orden de 2 pupusas de quesillo",
        categoria: "Pupusas",
        descripcion: "Dos pupusas rellenas de quesillo.",
        precio: 110,
        foto: "image/platos/pupusas.jpeg",
        tiempo: 15,
        activo: true
    },
    {
        id: 105,
        nombre: "Orden de 2 pupusas mixtas",
        categoria: "Pupusas",
        descripcion: "Dos pupusas con relleno mixto.",
        precio: 110,
        foto: "image/platos/pupusas-2.jpeg",
        tiempo: 15,
        activo: true
    },
    {
        id: 106,
        nombre: "Orden de 2 pupusas de chicharrón",
        categoria: "Pupusas",
        descripcion: "Dos pupusas rellenas de chicharrón.",
        precio: 120,
        foto: "image/platos/pupusas.jpeg",
        tiempo: 15,
        activo: true
    },

    // ==========================
    // POLLO
    // ==========================

    {
        id: 107,
        nombre: "½ pollo con tajadas",
        categoria: "Pollo",
        descripcion: "Medio pollo acompañado de tajadas.",
        precio: 160,
        foto: "image/platos/pollo-tajadas.jpeg",
        tiempo: 25,
        activo: true
    },
    {
        id: 108,
        nombre: "Porción con tajadas",
        categoria: "Pollo",
        descripcion: "Porción de pollo frito con tajadas.",
        precio: 190,
        foto: "image/platos/pollo-tajadas-2.jpeg",
        tiempo: 25,
        activo: true
    },

    // ==========================
    // HAMBURGUESAS
    // ==========================

    {
        id: 109,
        nombre: "Hamburguesa clásica con papas",
        categoria: "Hamburguesas",
        descripcion: "Hamburguesa clásica acompañada de papas fritas.",
        precio: 200,
        foto: "image/platos/hamburguesa.jpeg",
        tiempo: 20,
        activo: true
    },

    // ==========================
    // SOPAS
    // ==========================

    {
        id: 110,
        nombre: "Sopa de res",
        categoria: "Sopas",
        descripcion: "Sopa tradicional de res.",
        precio: 160,
        foto: "image/platos/sopa-res.jpeg",
        tiempo: 15,
        activo: true
    },

    // ==========================
    // BEBIDAS
    // ==========================

    {
        id: 111,
        nombre: "Refresco natural",
        categoria: "Bebidas",
        descripcion: "Refrescante bebida natural de frutas.",
        precio: 50,
        foto: "image/platos/refrescos.jpeg",
        galeria: [
            "image/platos/limon-jamaica.jpeg",
            "image/platos/refrescos.jpeg",
            "image/platos/refrescos-2.jpeg"
        ],
        tiempo: 5,
        activo: true
    }

];

// ==========================
// OBTENER MENÚ DIGITAL
// ==========================

function obtenerMenuDigital() {

    let disponibilidad = {};

    try {
        disponibilidad = JSON.parse(
            localStorage.getItem("corrales_disponibilidad")
        ) || {};
    } catch (error) {
        disponibilidad = {};
    }

    return MENU_CORRALES
        .filter(producto => producto.activo)
        .map(producto => ({
            ...producto,
            disponible: disponibilidad[String(producto.id)] !== false
        }));

}

// ==========================
// BUSCAR PRODUCTO
// ==========================

function obtenerProductoDigital(id) {

    return obtenerMenuDigital().find(
        producto => Number(producto.id) === Number(id)
    );

}

// ==========================
// OBTENER CATEGORÍAS
// ==========================

function obtenerCategoriasDigitales() {

    return [
        "Todos",
        ...new Set(
            obtenerMenuDigital().map(
                producto => producto.categoria
            )
        )
    ];

}

// ==========================
// FORMATO MONETARIO
// ==========================

function monedaDigital(valor) {

    return "L " + Number(valor).toLocaleString("es-HN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

}
