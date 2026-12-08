// Kredensial Khusus Admin
const ADMIN_CREDENTIALS = {
  username: "admin",
  password: "ecobrewscent123"
};

// Data Produk Awal
const defaultProducts = [
  {
    id: 1,
    name: "EcoBrew Scent",
    price: 8000,
    desc: "Pengharum ruangan aroma kopi. Cocok untuk di dalam ruangan ataupun di luar ruangan."
  },
];

let products = JSON.parse(localStorage.getItem("cf_products")) || defaultProducts;
let messages = JSON.parse(localStorage.getItem("cf_messages")) || [];

// Toggle Menu Mobile
function toggleMobileMenu() {
  const nav = document.getElementById("nav-menu");
  if (nav) nav.classList.toggle("show");
}

// Render Produk (Hanya berjalan di product.html)
function renderProducts() {
  const productList = document.getElementById("product-list");
  if (!productList) return;

  productList.innerHTML = "";
  products.forEach(item => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <div>
        <div class="product-icon">☕</div>
        <h3>${item.name}</h3>
        <p>${item.desc}</p>
      </div>
      <div>
        <div class="product-price">Rp ${Number(item.price).toLocaleString("id-ID")}</div>
        <a href="contact.html?order=${encodeURIComponent(item.name)}" class="btn-primary full-width">Pesan Sekarang</a>
      </div>
    `;
    productList.appendChild(card);
  });
}

// Logika Halaman Contact (contact.html)
function initContactPage() {
  const contactForm = document.getElementById("contact-form");
  if (!contactForm) return;

  // Isi otomatis kolom pesan jika datang dari tombol "Pesan Sekarang" di product.html
  const urlParams = new URLSearchParams(window.location.search);
  const orderedProduct = urlParams.get("order");
  if (orderedProduct) {
    document.getElementById("contact-message").value =
      `Halo COFFE FRESH, saya tertarik memesan produk: ${orderedProduct}. Mohon info ketersediaannya.`;
  }

  contactForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const name = document.getElementById("contact-name").value;
    const email = document.getElementById("contact-email").value;
    const message = document.getElementById("contact-message").value;

    messages.unshift({
      id: Date.now(),
      name,
      email,
      message,
      date: new Date().toLocaleString("id-ID")
    });

    localStorage.setItem("cf_messages", JSON.stringify(messages));
    document.getElementById("contact-status").innerText = "Terima kasih! Pesan Anda telah terkirim ke Admin.";
    this.reset();

    setTimeout(() => {
      document.getElementById("contact-status").innerText = "";
    }, 4000);
  });
}

// Logika Halaman Admin (admin.html)
function initAdminPage() {
  const loginForm = document.getElementById("login-form");
  const addProductForm = document.getElementById("add-product-form");
  if (!loginForm) return;

  checkAdminAuth();

  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const user = document.getElementById("admin-user").value;
    const pass = document.getElementById("admin-pass").value;
    const errorEl = document.getElementById("login-error");

    if (user === ADMIN_CREDENTIALS.username && pass === ADMIN_CREDENTIALS.password) {
      sessionStorage.setItem("cf_admin_logged_in", "true");
      errorEl.innerText = "";
      this.reset();
      checkAdminAuth();
    } else {
      errorEl.innerText = "Username atau Password salah!";
    }
  });

  if (addProductForm) {
    addProductForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const name = document.getElementById("prod-name").value;
      const price = document.getElementById("prod-price").value;
      const desc = document.getElementById("prod-desc").value;

      products.push({
        id: Date.now(),
        name,
        price: Number(price),
        desc
      });

      localStorage.setItem("cf_products", JSON.stringify(products));
      this.reset();
      renderAdminDashboard();
    });
  }
}

function checkAdminAuth() {
  const loginBox = document.getElementById("admin-login-box");
  const adminPanel = document.getElementById("admin-panel");
  if (!loginBox || !adminPanel) return;

  const isLoggedIn = sessionStorage.getItem("cf_admin_logged_in") === "true";
  if (isLoggedIn) {
    loginBox.style.display = "none";
    adminPanel.style.display = "block";
    renderAdminDashboard();
  } else {
    loginBox.style.display = "block";
    adminPanel.style.display = "none";
  }
}

function logoutAdmin() {
  sessionStorage.removeItem("cf_admin_logged_in");
  checkAdminAuth();
}

function renderAdminDashboard() {
  const prodCountEl = document.getElementById("total-products-count");
  const msgCountEl = document.getElementById("total-messages-count");
  if (!prodCountEl || !msgCountEl) return;

  prodCountEl.innerText = products.length;
  msgCountEl.innerText = messages.length;

  const adminProdList = document.getElementById("admin-product-list");
  adminProdList.innerHTML = "";
  products.forEach(item => {
    const div = document.createElement("div");
    div.className = "admin-list-item";
    div.innerHTML = `
      <div>
        <strong>${item.name}</strong><br>
        <small>Rp ${Number(item.price).toLocaleString("id-ID")}</small>
      </div>
      <button class="btn-danger" onclick="deleteProduct(${item.id})">Hapus</button>
    `;
    adminProdList.appendChild(div);
  });

  const adminMsgList = document.getElementById("admin-message-list");
  adminMsgList.innerHTML = messages.length === 0 ? "<p>Belum ada pesan masuk.</p>" : "";
  messages.forEach(msg => {
    const div = document.createElement("div");
    div.className = "admin-list-item";
    div.style.flexDirection = "column";
    div.style.alignItems = "flex-start";
    div.innerHTML = `
      <div style="width:100%; display:flex; justify-content:space-between;">
        <strong>${msg.name} (${msg.email})</strong>
        <small>${msg.date}</small>
      </div>
      <p style="margin: 5px 0; font-size: 14px;">${msg.message}</p>
      <button class="btn-danger" onclick="deleteMessage(${msg.id})">Hapus Pesan</button>
    `;
    adminMsgList.appendChild(div);
  });
}

function deleteProduct(id) {
  products = products.filter(p => p.id !== id);
  localStorage.setItem("cf_products", JSON.stringify(products));
  renderAdminDashboard();
}

function deleteMessage(id) {
  messages = messages.filter(m => m.id !== id);
  localStorage.setItem("cf_messages", JSON.stringify(messages));
  renderAdminDashboard();
}

// Jalankan fungsi sesuai halaman yang sedang dibuka
document.addEventListener("DOMContentLoaded", () => {
  renderProducts();
  initContactPage();
  initAdminPage();
});