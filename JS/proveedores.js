
// =====================================
// GESTIÓN DE PROVEEDORES
// =====================================

const categoriasProveedor = [

    "Carnes",
    "Granos básicos",
    "Vegetales",
    "Lácteos",
    "Bebidas",
    "Alimentos",
    "Productos generales",
    "Productos de limpieza",
    "Otros"

];

const categoriasInicialesProveedor = {

    1: "Carnes",
    2: "Granos básicos",
    3: "Productos generales",
    4: "Vegetales",
    5: "Alimentos"

};

// Completar los campos de proveedores existentes

proveedores.forEach(p => {

    p.rtn ??= "";
    p.contacto ??= "";
    p.telefono ??= "";
    p.correo ??= "";
    p.direccion ??= "";
    p.observaciones ??= "";

    p.categoria ??=
        categoriasInicialesProveedor[p.id] || "Otros";

});

function guardarProveedores() {

    localStorage.setItem(
        "corrales_proveedores",
        JSON.stringify(proveedores)
    );

}

function codigoProveedor(id) {

    return "PRO-" + String(id).padStart(3, "0");

}

function comprasDelProveedor(id) {

    return compras.filter(c =>
        c.proveedorId === id
    );

}

function totalCompradoProveedor(id) {

    return comprasDelProveedor(id).reduce(
        (total, compra) => total + compra.total,
        0
    );

}

function seguroProveedor(valor) {

    return textoSeguro(String(valor ?? ""));

}

// =====================================
// INTERFAZ PRINCIPAL
// =====================================

function renderizarProveedores() {

    const contenedor = document.getElementById(
        "moduloDinamico"
    );

    contenedor.innerHTML = `

        <div class="prov-encabezado">

            <div>

                <h1>Gestión de proveedores</h1>

                <p>
                    Administración y control de proveedores
                    del restaurante.
                </p>

            </div>

            <button class="inv-boton"
                    onclick="abrirFormularioProveedor()">

                <i class="fa-solid fa-plus"></i>
                Nuevo proveedor

            </button>

        </div>

        <div class="prov-indicadores"
             id="indicadoresProveedores">
        </div>

        <article class="prov-panel">

            <h3>Directorio de proveedores</h3>

            <div class="prov-filtros">

                <div class="inv-buscador">

                    <i class="fa-solid fa-magnifying-glass"></i>

                    <input type="text"
                           id="buscarProveedor"
                           placeholder="Buscar proveedor, RTN o contacto..."
                           oninput="renderizarTablaProveedores()">

                </div>

                <select id="filtroEstadoProveedor"
                        onchange="renderizarTablaProveedores()">

                    <option value="">Todos los estados</option>
                    <option value="activo">Activos</option>
                    <option value="inactivo">Inactivos</option>

                </select>

                <select id="filtroCategoriaProveedor"
                        onchange="renderizarTablaProveedores()">

                    <option value="">Todas las categorías</option>

                    ${categoriasProveedor.map(c => `

                        <option value="${c}">
                            ${c}
                        </option>

                    `).join("")}

                </select>

            </div>

            <div class="tabla-contenedor">

                <table>

                    <thead>

                        <tr>

                            <th>Código</th>
                            <th>Proveedor</th>
                            <th>Contacto</th>
                            <th>Teléfono</th>
                            <th>Compras</th>
                            <th>Total comprado</th>
                            <th>Estado</th>
                            <th>Acciones</th>

                        </tr>

                    </thead>

                    <tbody id="tablaProveedores"></tbody>

                </table>

            </div>

        </article>

        <dialog class="prov-modal"
                id="modalProveedor">
        </dialog>

    `;

    actualizarIndicadoresProveedores();

    renderizarTablaProveedores();

}

// =====================================
// INDICADORES
// =====================================

function actualizarIndicadoresProveedores() {

    const indicadores = [

        {
            titulo: "Total de proveedores",
            valor: proveedores.length,
            icono: "fa-truck"
        },

        {
            titulo: "Proveedores activos",
            valor: proveedores.filter(p => p.activo).length,
            icono: "fa-circle-check"
        },

        {
            titulo: "Proveedores inactivos",
            valor: proveedores.filter(p => !p.activo).length,
            icono: "fa-user-slash"
        },

        {
            titulo: "Compras registradas",
            valor: compras.length,
            icono: "fa-cart-shopping"
        }

    ];

    document.getElementById(
        "indicadoresProveedores"
    ).innerHTML = indicadores.map(i => `

        <article class="prov-tarjeta">

            <i class="fa-solid ${i.icono}"></i>

            <p>${i.titulo}</p>

            <h2>${i.valor}</h2>

        </article>

    `).join("");

}

// =====================================
// TABLA Y FILTROS
// =====================================

function renderizarTablaProveedores() {

    const buscar = document.getElementById(
        "buscarProveedor"
    ).value.toLowerCase().trim();

    const estado = document.getElementById(
        "filtroEstadoProveedor"
    ).value;

    const categoria = document.getElementById(
        "filtroCategoriaProveedor"
    ).value;

    const filtrados = proveedores.filter(p => {

        const texto = [

            codigoProveedor(p.id),
            p.nombre,
            p.rtn,
            p.contacto,
            p.telefono,
            p.categoria

        ].join(" ").toLowerCase();

        return texto.includes(buscar) &&

            (!estado ||
                (estado === "activo" && p.activo) ||
                (estado === "inactivo" && !p.activo)) &&

            (!categoria || p.categoria === categoria);

    });

    document.getElementById(
        "tablaProveedores"
    ).innerHTML = filtrados.map(p => `

        <tr>

            <td>${codigoProveedor(p.id)}</td>

            <td>

                <div class="prov-identidad">

                    <div class="prov-avatar">

                        <i class="fa-solid fa-building"></i>

                    </div>

                    <div>

                        <strong>
                            ${seguroProveedor(p.nombre)}
                        </strong>

                        <small>
                            ${seguroProveedor(p.categoria)}
                        </small>

                    </div>

                </div>

            </td>

            <td>
                ${seguroProveedor(p.contacto || "Sin registro")}
            </td>

            <td>
                ${seguroProveedor(p.telefono || "Sin registro")}
            </td>

            <td>
                ${comprasDelProveedor(p.id).length}
            </td>

            <td>

                <strong>
                    ${moneda(totalCompradoProveedor(p.id))}
                </strong>

            </td>

            <td>

                <span class="prov-estado
                    ${p.activo ? "prov-activo" : "prov-inactivo"}">

                    ${p.activo ? "Activo" : "Inactivo"}

                </span>

            </td>

            <td>

                <div class="prov-acciones">

                    <button class="inv-accion"
                            title="Ver detalle"
                            onclick="verDetalleProveedor(${p.id})">

                        <i class="fa-solid fa-eye"></i>

                    </button>

                    <button class="inv-accion"
                            title="Editar proveedor"
                            onclick="abrirFormularioProveedor(${p.id})">

                        <i class="fa-solid fa-pen-to-square"></i>

                    </button>

                    <button class="inv-accion"
                            title="${p.activo ? "Desactivar" : "Activar"}"
                            onclick="confirmarEstadoProveedor(${p.id})">

                        <i class="fa-solid
                            ${p.activo ? "fa-ban" : "fa-circle-check"}">
                        </i>

                    </button>

                </div>

            </td>

        </tr>

    `).join("") || `

        <tr>

            <td colspan="8" class="inv-vacio">

                No se encontraron proveedores.

            </td>

        </tr>

    `;

}

// =====================================
// CONTROL DE VENTANAS
// =====================================

function abrirModalProveedor(titulo, contenido) {

    const modal = document.getElementById(
        "modalProveedor"
    );

    modal.innerHTML = `

        <div class="inv-modal-header">

            <h3>${titulo}</h3>

            <button type="button"
                    class="inv-cerrar"
                    onclick="cerrarModalProveedor()">

                <i class="fa-solid fa-xmark"></i>

            </button>

        </div>

        ${contenido}

    `;

    modal.style.width = "";

    if (!modal.open) {

        modal.showModal();

    }

}

function cerrarModalProveedor() {

    document.getElementById("modalProveedor").close();

}

// =====================================
// FORMULARIO
// =====================================

function abrirFormularioProveedor(id = null) {

    const proveedor = proveedores.find(p => p.id === id);

    const datos = proveedor || {

        nombre: "",
        rtn: "",
        contacto: "",
        telefono: "",
        correo: "",
        categoria: "",
        direccion: "",
        observaciones: "",
        activo: true

    };

    abrirModalProveedor(

        proveedor
            ? "Editar proveedor"
            : "Registrar nuevo proveedor",

        `

        <form onsubmit="guardarFormularioProveedor(event, ${id})">

            <div class="inv-campo">

                <label>Nombre comercial *</label>

                <input type="text"
                       id="provNombre"
                       maxlength="120"
                       required>

            </div>

            <div class="inv-dos-columnas">

                <div class="inv-campo">

                    <label>RTN</label>

                    <input type="text"
                           id="provRTN"
                           maxlength="14"
                           inputmode="numeric"
                           pattern="[0-9]{14}"
                           title="Ingrese 14 dígitos">

                </div>

                <div class="inv-campo">

                    <label>Categoría *</label>

                    <select id="provCategoria" required>

                        <option value="">
                            Seleccione una categoría
                        </option>

                        ${categoriasProveedor.map(c => `

                            <option value="${c}">
                                ${c}
                            </option>

                        `).join("")}

                    </select>

                </div>

            </div>

            <div class="inv-dos-columnas">

                <div class="inv-campo">

                    <label>Persona de contacto</label>

                    <input type="text"
                           id="provContacto"
                           maxlength="100">

                </div>

                <div class="inv-campo">

                    <label>Teléfono</label>

                    <input type="tel"
                           id="provTelefono"
                           maxlength="25"
                           placeholder="+504">

                </div>

            </div>

            <div class="inv-campo">

                <label>Correo electrónico</label>

                <input type="email"
                       id="provCorreo"
                       maxlength="120">

            </div>

            <div class="inv-campo">

                <label>Dirección</label>

                <textarea id="provDireccion"
                          maxlength="250"
                          rows="2"></textarea>

            </div>

            <div class="inv-campo">

                <label>Observaciones</label>

                <textarea id="provObservaciones"
                          maxlength="500"
                          rows="3"></textarea>

            </div>

            <div class="inv-campo">

                <label>Estado del proveedor</label>

                <select id="provEstado">

                    <option value="activo">Activo</option>
                    <option value="inactivo">Inactivo</option>

                </select>

            </div>

            <div class="prov-aviso">

                <i class="fa-solid fa-circle-info"></i>

                Los proveedores activos estarán disponibles
                para registrar nuevas compras.

            </div>

            <div class="prov-error"
                 id="errorProveedor"
                 role="alert">
            </div>

            <div class="inv-modal-footer">

                <button type="button"
                        class="inv-boton-secundario"
                        onclick="cerrarModalProveedor()">

                    Cancelar

                </button>

                <button type="submit"
                        class="inv-boton">

                    <i class="fa-solid fa-floppy-disk"></i>

                    Guardar proveedor

                </button>

            </div>

        </form>

        `

    );

    // Cargar los valores existentes

    document.getElementById("provNombre").value =
        datos.nombre;

    document.getElementById("provRTN").value =
        datos.rtn;

    document.getElementById("provContacto").value =
        datos.contacto;

    document.getElementById("provTelefono").value =
        datos.telefono;

    document.getElementById("provCorreo").value =
        datos.correo;

    document.getElementById("provCategoria").value =
        datos.categoria;

    document.getElementById("provDireccion").value =
        datos.direccion;

    document.getElementById("provObservaciones").value =
        datos.observaciones;

    document.getElementById("provEstado").value =
        datos.activo ? "activo" : "inactivo";

}

// =====================================
// GUARDAR PROVEEDOR
// =====================================

function guardarFormularioProveedor(event, id) {

    event.preventDefault();

    const error = document.getElementById(
        "errorProveedor"
    );

    error.textContent = "";

    const datos = {

        nombre: document.getElementById(
            "provNombre"
        ).value.trim(),

        rtn: document.getElementById(
            "provRTN"
        ).value.trim(),

        contacto: document.getElementById(
            "provContacto"
        ).value.trim(),

        telefono: document.getElementById(
            "provTelefono"
        ).value.trim(),

        correo: document.getElementById(
            "provCorreo"
        ).value.trim(),

        categoria: document.getElementById(
            "provCategoria"
        ).value,

        direccion: document.getElementById(
            "provDireccion"
        ).value.trim(),

        observaciones: document.getElementById(
            "provObservaciones"
        ).value.trim(),

        activo: document.getElementById(
            "provEstado"
        ).value === "activo"

    };

    if (
        !datos.nombre ||
        !categoriasProveedor.includes(datos.categoria)
    ) {

        error.textContent =
            "Complete los campos obligatorios.";

        return;

    }

    if (datos.rtn && !/^\d{14}$/.test(datos.rtn)) {

        error.textContent =
            "El RTN debe contener 14 dígitos.";

        return;

    }

    const duplicado = proveedores.some(p =>

        p.id !== id && (

            p.nombre.toLowerCase() ===
                datos.nombre.toLowerCase() ||

            (datos.rtn && p.rtn === datos.rtn)

        )

    );

    if (duplicado) {

        error.textContent =
            "Ya existe un proveedor con ese nombre o RTN.";

        return;

    }

    const respaldo = JSON.stringify(proveedores);

    try {

        if (id === null) {

            const nuevoId = Math.max(
                0, ...proveedores.map(p => p.id)
            ) + 1;

            proveedores.push({

                id: nuevoId,

                ...datos,

                fechaRegistro: new Date().toISOString()

            });

        } else {

            const proveedor = proveedores.find(
                p => p.id === id
            );

            if (!proveedor) {

                error.textContent =
                    "El proveedor no existe.";

                return;

            }

            Object.assign(proveedor, datos);

            proveedor.fechaModificacion =
                new Date().toISOString();

        }

        guardarProveedores();

    } catch (e) {

        proveedores = JSON.parse(respaldo);

        error.textContent =
            "No se pudo guardar el proveedor.";

        return;

    }

    cerrarModalProveedor();

    actualizarIndicadoresProveedores();

    renderizarTablaProveedores();

    mensajeInventario(

        id === null
            ? "Proveedor registrado correctamente."
            : "Proveedor actualizado correctamente."

    );

}

// =====================================
// ACTIVAR Y DESACTIVAR PROVEEDORES
// =====================================

function confirmarEstadoProveedor(id) {

    const proveedor = proveedores.find(p => p.id === id);

    if (!proveedor) return;

    const accion = proveedor.activo
        ? "Desactivar"
        : "Activar";

    abrirModalProveedor(`${accion} proveedor`, `

        <div class="prov-aviso">

            ¿Desea ${accion.toLowerCase()} al proveedor

            <strong>
                ${seguroProveedor(proveedor.nombre)}
            </strong>?

        </div>

        <p style="font-size:14px;line-height:1.7">

            ${proveedor.activo

                ? "El proveedor dejará de estar disponible para nuevas compras. Su historial permanecerá registrado."

                : "El proveedor volverá a estar disponible para registrar nuevas compras."

            }

        </p>

        <div class="prov-error"
             id="errorEstadoProveedor">
        </div>

        <div class="inv-modal-footer">

            <button class="inv-boton-secundario"
                    onclick="cerrarModalProveedor()">

                Cancelar

            </button>

            <button class="inv-boton"
                    onclick="cambiarEstadoProveedor(${id})">

                ${accion} proveedor

            </button>

        </div>

    `);

}

function cambiarEstadoProveedor(id) {

    const proveedor = proveedores.find(p => p.id === id);

    if (!proveedor) return;

    const estadoAnterior = proveedor.activo;

    proveedor.activo = !proveedor.activo;

    try {

        guardarProveedores();

    } catch (e) {

        proveedor.activo = estadoAnterior;

        document.getElementById(
            "errorEstadoProveedor"
        ).textContent = "No se pudo actualizar el estado.";

        return;

    }

    cerrarModalProveedor();

    actualizarIndicadoresProveedores();

    renderizarTablaProveedores();

    mensajeInventario(

        proveedor.activo
            ? "Proveedor activado correctamente."
            : "Proveedor desactivado correctamente."

    );

}

// =====================================
// ACTIVAR Y DESACTIVAR PROVEEDORES
// =====================================

function confirmarEstadoProveedor(id) {

    const proveedor = proveedores.find(p => p.id === id);

    if (!proveedor) return;

    const accion = proveedor.activo
        ? "Desactivar"
        : "Activar";

    abrirModalProveedor(`${accion} proveedor`, `

        <div class="prov-aviso">

            ¿Desea ${accion.toLowerCase()} al proveedor

            <strong>
                ${seguroProveedor(proveedor.nombre)}
            </strong>?

        </div>

        <p style="font-size:14px;line-height:1.7">

            ${proveedor.activo

                ? "El proveedor dejará de estar disponible para nuevas compras. Su historial permanecerá registrado."

                : "El proveedor volverá a estar disponible para registrar nuevas compras."

            }

        </p>

        <div class="prov-error"
             id="errorEstadoProveedor">
        </div>

        <div class="inv-modal-footer">

            <button class="inv-boton-secundario"
                    onclick="cerrarModalProveedor()">

                Cancelar

            </button>

            <button class="inv-boton"
                    onclick="cambiarEstadoProveedor(${id})">

                ${accion} proveedor

            </button>

        </div>

    `);

}

function cambiarEstadoProveedor(id) {

    const proveedor = proveedores.find(p => p.id === id);

    if (!proveedor) return;

    const estadoAnterior = proveedor.activo;

    proveedor.activo = !proveedor.activo;

    try {

        guardarProveedores();

    } catch (e) {

        proveedor.activo = estadoAnterior;

        document.getElementById(
            "errorEstadoProveedor"
        ).textContent = "No se pudo actualizar el estado.";

        return;

    }

    cerrarModalProveedor();

    actualizarIndicadoresProveedores();

    renderizarTablaProveedores();

    mensajeInventario(

        proveedor.activo
            ? "Proveedor activado correctamente."
            : "Proveedor desactivado correctamente."

    );

}

// =====================================
// DETALLE DEL PROVEEDOR
// =====================================

function verDetalleProveedor(id) {

    const proveedor = proveedores.find(p => p.id === id);

    if (!proveedor) return;

    const historial = comprasDelProveedor(id);

    const datos = [

        ["Código", codigoProveedor(proveedor.id)],
        ["Nombre comercial", proveedor.nombre],
        ["RTN", proveedor.rtn],
        ["Categoría", proveedor.categoria],
        ["Contacto", proveedor.contacto],
        ["Teléfono", proveedor.telefono],
        ["Correo electrónico", proveedor.correo],
        ["Dirección", proveedor.direccion],
        ["Estado", proveedor.activo ? "Activo" : "Inactivo"]

    ];

    abrirModalProveedor("Detalle del proveedor", `

        <div class="prov-identidad"
             style="margin-bottom:25px">

            <div class="prov-avatar">

                <i class="fa-solid fa-truck"></i>

            </div>

            <div>

                <h3>
                    ${seguroProveedor(proveedor.nombre)}
                </h3>

                <small>
                    ${codigoProveedor(proveedor.id)}
                </small>

            </div>

        </div>

        <div class="prov-detalle">

            ${datos.map(d => `

                <div>

                    <small>${d[0]}</small>

                    <strong>
                        ${seguroProveedor(d[1] || "Sin registro")}
                    </strong>

                </div>

            `).join("")}

        </div>

        <div>

            <strong>Observaciones</strong>

            <p style="margin-top:8px;font-size:14px">

                ${seguroProveedor(
                    proveedor.observaciones || "Sin observaciones"
                )}

            </p>

        </div>

        <div class="prov-resumen">

            <div class="prov-detalle"
                 style="margin-bottom:0">

                <div>

                    <small>Compras realizadas</small>

                    <h2>${historial.length}</h2>

                </div>

                <div>

                    <small>Total comprado</small>

                    <h2>
                        ${moneda(totalCompradoProveedor(id))}
                    </h2>

                </div>

            </div>

        </div>

        <h3 style="margin-bottom:15px">

            Historial de compras

        </h3>

        <div class="tabla-contenedor">

            <table>

                <thead>

                    <tr>

                        <th>Código</th>
                        <th>Fecha</th>
                        <th>Insumo</th>
                        <th>Cantidad</th>
                        <th>Total</th>

                    </tr>

                </thead>

                <tbody>

                    ${[...historial].reverse().map(c => `

                        <tr>

                            <td>${codigoCompra(c.id)}</td>

                            <td>${seguroProveedor(c.fecha)}</td>

                            <td>${seguroProveedor(c.insumo)}</td>

                            <td>

                                ${c.cantidad}
                                ${seguroProveedor(c.unidad)}

                            </td>

                            <td>${moneda(c.total)}</td>

                        </tr>

                    `).join("") || `

                        <tr>

                            <td colspan="5" class="inv-vacio">

                                No tiene compras registradas.

                            </td>

                        </tr>

                    `}

                </tbody>

            </table>

        </div>

        <div class="inv-modal-footer">

            <button class="inv-boton-secundario"
                    onclick="cerrarModalProveedor()">

                Cerrar

            </button>

            <button class="inv-boton"
                    onclick="abrirFormularioProveedor(${id})">

                <i class="fa-solid fa-pen-to-square"></i>

                Editar proveedor

            </button>

        </div>

    `);

    document.getElementById(
        "modalProveedor"
    ).style.width = "900px";

}
