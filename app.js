/* ============================================
    PIERO TATTOO · app.js 
   ============================================ */

// ============ UTILIDADES ============
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

// ============ NAVBAR ============
function initNavbar() {
    const navbar = $('#navbar');
    const hamburger = $('#hamburger');
    const navLinks = $('#nav-links');

    window.addEventListener('scroll', () => {
        navbar?.classList.toggle('scrolled', window.scrollY > 50);
    });

    hamburger?.addEventListener('click', () => {
        hamburger.classList.toggle('open');
        navLinks?.classList.toggle('open');
    });

    $$('#nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            hamburger?.classList.remove('open');
            navLinks?.classList.remove('open');
        });
    });
}

// ============ CARRITO ============
const CART_KEY = 'piero_tattoo_carrito';

function getCarrito() {
    try {
        return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch {
        return [];
    }
}

function saveCarrito(carrito) {
    localStorage.setItem(CART_KEY, JSON.stringify(carrito));
    updateCartUI();
}

function agregarAlCarrito(nombre, precio, img = '') {
    const carrito = getCarrito();
    const existente = carrito.find(i => i.nombre === nombre);

    if (existente) {
        existente.cantidad++;
    } else {
        carrito.push({ nombre, precio, img, cantidad: 1 });
    }

    saveCarrito(carrito);
    showToast(`✓ ${nombre} agregado`);
}

window.agregarAlCarrito = agregarAlCarrito;

function updateCartUI() {
    const carrito = getCarrito();
    const total = carrito.reduce((sum, i) => sum + i.precio * i.cantidad, 0);
    const totalItems = carrito.reduce((sum, i) => sum + i.cantidad, 0);

    // Contador navbar
    $$('#nav-cart-count').forEach(el => el.textContent = totalItems);

    const listaEl = $('#carrito-lista');
    const vacioEl = $('#carrito-vacio');
    const summaryEl = $('#cart-summary');

    if (!listaEl) return;

    if (carrito.length === 0) {
        vacioEl.style.display = 'block';
        listaEl.innerHTML = '';
        summaryEl.style.display = 'none';
        return;
    }

    vacioEl.style.display = 'none';
    summaryEl.style.display = 'block';

    listaEl.innerHTML = carrito.map(item => `
        <li class="cart-item">
            <img src="${item.img || 'fotos/logo.png'}" alt="${item.nombre}">
            <div>
                <strong>${item.nombre}</strong>
                <span>$${item.precio}</span>
            </div>
            <div>
                <button onclick="cambiarCantidad('${item.nombre}', -1)">−</button>
                <span>${item.cantidad}</span>
                <button onclick="cambiarCantidad('${item.nombre}', 1)">+</button>
            </div>
            <span>$${item.precio * item.cantidad}</span>
            <button onclick="eliminarItem('${item.nombre}')">✕</button>
        </li>
    `).join('');

    let deposito = total * 0.3;

    $('#subtotal').textContent = `$${total}`;
    $('#deposito').textContent = `$${deposito.toFixed(2)}`;
    $('#total-final').textContent = `$${total}`;
}

window.cambiarCantidad = function(nombre, delta) {
    const carrito = getCarrito();
    const item = carrito.find(i => i.nombre === nombre);
    if (!item) return;

    item.cantidad += delta;

    if (item.cantidad <= 0) {
        const index = carrito.indexOf(item);
        carrito.splice(index, 1);
    }

    saveCarrito(carrito);
};

window.eliminarItem = function(nombre) {
    const carrito = getCarrito().filter(i => i.nombre !== nombre);
    saveCarrito(carrito);
};

function initCarrito() {
    updateCartUI();

    $('#vaciar-carrito')?.addEventListener('click', () => {
        if (confirm('¿Vaciar carrito?')) {
            saveCarrito([]);
        }
    });
}

function enviarCarritoWhatsApp() {
    const carrito = getCarrito();

    if (carrito.length === 0) {
        alert("Tu carrito está vacío");
        return;
    }

    let mensaje = "🛒 Nuevo pedido:\n\n";

    carrito.forEach(item => {
        mensaje += `• ${item.nombre} x${item.cantidad} - $${item.precio * item.cantidad}\n`;
    });

    const total = carrito.reduce((sum, i) => sum + i.precio * i.cantidad, 0);

    mensaje += `\nTotal: $${total}`;

    const url = `https://wa.me/18493978591?text=${encodeURIComponent(mensaje)}`;
    window.open(url, "_blank");
}

// ============ TOAST ============
function showToast(msg) {
    let toast = $('#toast-container');

    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast-container';
        toast.style.cssText = `
            position: fixed;
            bottom: 5rem;
            left: 50%;
            transform: translateX(-50%);
            z-index: 9999;
        `;
        document.body.appendChild(toast);
    }

    const el = document.createElement('div');
    el.textContent = msg;
    el.style.cssText = `
        background:#c9a84c;
        padding:10px 20px;
        border-radius:30px;
        margin-top:5px;
    `;

    toast.appendChild(el);
    setTimeout(() => el.remove(), 2000);
}

// ============ FORMULARIO CONTACTO ============
function initContactoForm() {
    const form = document.getElementById("form-contacto");
    if (!form) return; // 🔥 evita error

    form.addEventListener("submit", function(e) {
        e.preventDefault();

        let nombre = document.getElementById("nombre").value.trim();
        let correo = document.getElementById("correo").value.trim();
        let mensaje = document.getElementById("mensaje").value.trim();

        if (!nombre || !correo || !mensaje) {
            alert("Completa todos los campos");
            return;
        }

        let texto = `Hola, soy ${nombre}. Mi correo es ${correo}. ${mensaje}`;
        let url = `https://wa.me/18493978591?text=${encodeURIComponent(texto)}`;

        const exito = document.getElementById("mensaje-exito");
        if (exito) exito.style.display = "block";

        setTimeout(() => {
            window.open(url, "_blank");
        }, 800);
    });
}

function cambiarServicio() {
    const servicio = document.getElementById("servicio").value;

    const tattoo = document.getElementById("opciones-tatuaje");
    const piercing = document.getElementById("opciones-piercing");

    const zonaTattoo = document.getElementById("zona-tatuaje");
    const zonaPiercing = document.getElementById("zona-piercing");

    if (servicio === "tatuaje") {
        tattoo.style.display = "block";
        piercing.style.display = "none";

        zonaTattoo.style.display = "block";
        zonaPiercing.style.display = "none";
    } 
    else if (servicio === "piercing") {
        tattoo.style.display = "none";
        piercing.style.display = "block";

        zonaTattoo.style.display = "none";
        zonaPiercing.style.display = "block";
    } 
    else {
        tattoo.style.display = "none";
        piercing.style.display = "none";

        zonaTattoo.style.display = "none";
        zonaPiercing.style.display = "none";
    }
}

// ============ INIT ============
document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initCarrito();
    initContactoForm();
    initAgendaForm();
});

function initAgendaForm() {
    const form = document.getElementById("agenda-form");
    if (!form) return;

    form.addEventListener("submit", function(e) {
        e.preventDefault();

        let nombre = document.getElementById("nombre").value;
        let telefono = document.getElementById("telefono").value;
        let fecha = document.getElementById("fecha").value;
        let hora = document.getElementById("hora").value;
        let idea = document.getElementById("idea").value;

        let servicio = document.getElementById("servicio")?.value || "";
        let tinta = document.getElementById("tinta")?.value || "";
        let tipoPiercing = document.getElementById("tipo-piercing")?.value || "";
        let alergias = document.getElementById("alergias")?.value || "";

        let texto = `📅 NUEVA CITA

👤 Nombre: ${nombre}
📞 Teléfono: ${telefono}

🛠 Servicio: ${servicio}
🎨 Tinta: ${tinta}
💎 Piercing: ${tipoPiercing}

⚠️ Alergias: ${alergias}

📆 Fecha: ${fecha}
⏰ Hora: ${hora}

📝 Idea:
${idea}`;

        let url = `https://wa.me/18493978591?text=${encodeURIComponent(texto)}`;

        window.open(url, "_blank");
    });
}