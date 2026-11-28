

// Mostrar y ocultar contraseña

const password = document.getElementById("password");
const verPassword = document.getElementById("verPassword");

verPassword.addEventListener("click", function () {

    password.type = password.type === "password"
        ? "text"
        : "password";

});

// Inicio de sesión

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const correo = document.getElementById("correo").value;
    const clave = document.getElementById("password").value;
    const rol = document.getElementById("rol").value;

   if (!correo.trim() || !clave.trim() || !rol) {

    Swal.fire({

        icon: "warning",
        title: "Campos incompletos",

        text: "Completa tus credenciales y selecciona tu perfil de acceso para continuar.",

        confirmButtonText: "Entendido",
        iconColor: "#C5A059",
        background: "#FFFFFF",
        backdrop: "rgba(0, 0, 0, 0.55)",
        footer: "CORRALES RESTAURANT",
        buttonsStyling: false,

        customClass: {
            popup: "alerta-corrales",
            title: "alerta-titulo",
            htmlContainer: "alerta-texto",
            confirmButton: "alerta-boton",
            footer: "alerta-footer"
        }

    });

    return;
}

    switch (rol) {

        case "administrador":
            window.location.href = "./administrador.html";
            break;

        case "cajero":
            window.location.href = "./cajero.html";
            break;

        case "cocina":
            window.location.href = "./cocina.html";
            break;

        default:
            alert("Seleccione un rol válido.");

    }

});

// ====================================
// SELECTOR PERSONALIZADO DE PERFIL
// ====================================

const btnPerfil =
    document.getElementById("btnPerfil");

const opcionesPerfil =
    document.getElementById("opcionesPerfil");

const textoPerfil =
    document.getElementById("textoPerfil");

const iconoPerfil =
    document.getElementById("iconoPerfil");

const campoRol =
    document.getElementById("rol");

function cerrarSelectorPerfil() {

    opcionesPerfil.classList.remove("visible");
    btnPerfil.classList.remove("abierto");

    btnPerfil.setAttribute("aria-expanded", "false");

}

// Abrir y cerrar el selector

btnPerfil.addEventListener("click", function () {

    const abierto =
        opcionesPerfil.classList.toggle("visible");

    btnPerfil.classList.toggle("abierto", abierto);

    btnPerfil.setAttribute(
        "aria-expanded", String(abierto)
    );

});

// Seleccionar perfil

document.querySelectorAll(".perfil-opcion")
    .forEach(function (opcion) {

        opcion.addEventListener("click", function () {

            campoRol.value = opcion.dataset.rol;

            textoPerfil.textContent =
                opcion.dataset.nombre;

            iconoPerfil.className =
                "fa-solid " + opcion.dataset.icono;

            document.querySelectorAll(".perfil-opcion")
                .forEach(item => {
                    item.classList.remove("seleccionado");
                });

            opcion.classList.add("seleccionado");

            cerrarSelectorPerfil();

            btnPerfil.focus();

        });

    });

// Cerrar al presionar fuera

document.addEventListener("click", function (event) {

    if (!event.target.closest(".selector-perfil")) {

        cerrarSelectorPerfil();

    }

});

// Cerrar con la tecla Escape

document.addEventListener("keydown", function (event) {

    if (event.key === "Escape" &&
        opcionesPerfil.classList.contains("visible")) {

        cerrarSelectorPerfil();
        btnPerfil.focus();

    }

});
