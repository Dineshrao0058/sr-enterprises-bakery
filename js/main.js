const defaultProducts = [
  { id: 1, name: "Classic Butter Croissant", description: "Flaky, buttery layers baked fresh every morning.", price: 45, category: "pastry", badge: "Popular", emoji: "🥐", image: "assets/images/croissant.jpg" },
  { id: 2, name: "Chocolate Truffle Cake", description: "Rich dark chocolate cake with smooth truffle frosting.", price: 650, category: "cake", badge: "Best Seller", emoji: "🎂", image: "assets/images/chocolate-cake.jpg" },
  { id: 3, name: "Artisan Sourdough Bread", description: "Naturally fermented, crusty outside, soft inside.", price: 120, category: "bread", badge: null, emoji: "🍞", image: "assets/images/sourdough.jpg" },
  { id: 4, name: "Assorted Cookie Box", description: "A gift-ready box of twelve signature cookies.", price: 280, category: "cookie", badge: "Gift Ready", emoji: "🍪", image: "assets/images/cookies.jpg" },
  { id: 5, name: "Red Velvet Cupcakes", description: "Six moist red velvet cupcakes with cream cheese frosting.", price: 320, category: "cake", badge: null, emoji: "🧁", image: "assets/images/cupcakes.jpg" },
  { id: 6, name: "Garlic Herb Focaccia", description: "Italian-style flatbread with herbs and olive oil.", price: 150, category: "bread", badge: "Fresh", emoji: "🥖", image: "assets/images/focaccia.jpg" },
  { id: 7, name: "Mango Passion Tart", description: "Seasonal tropical fruit tart with a buttery crust.", price: 180, category: "pastry", badge: null, emoji: "🥧", image: "assets/images/fruit-tart.jpg" },
  { id: 8, name: "Almond Biscotti", description: "Crunchy twice-baked Italian cookies for coffee time.", price: 160, category: "cookie", badge: null, emoji: "☕", image: "assets/images/biscotti.jpg" }
];

function getProducts() {
  try {
    const stored = localStorage.getItem("sr_products");
    if (stored) {
      const products = JSON.parse(stored);
      return products.map(product => {
        const original = defaultProducts.find(item => item.id === product.id);
        return original ? { ...original, ...product, image: product.image || original.image } : product;
      });
    }
  } catch (error) {}
  localStorage.setItem("sr_products", JSON.stringify(defaultProducts));
  return defaultProducts;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]);
}

function getCart() {
  try { return JSON.parse(localStorage.getItem("sr_cart") || "[]"); }
  catch (error) { return []; }
}

function saveCart(cart) {
  localStorage.setItem("sr_cart", JSON.stringify(cart));
  updateCart();
}

function addToCart(productId) {
  const product = getProducts().find(item => item.id === productId);
  if (!product) return;
  const cart = getCart();
  const existing = cart.find(item => item.id === productId);
  if (existing) existing.quantity += 1;
  else cart.push({ id: product.id, name: product.name, price: Number(product.price), emoji: product.emoji || "🧁", image: product.image || "", quantity: 1 });
  saveCart(cart);
  showToast(`${product.name} added to your bag`);
}

function changeQuantity(productId, amount) {
  let cart = getCart();
  cart = cart.map(item => item.id === productId ? { ...item, quantity: item.quantity + amount } : item).filter(item => item.quantity > 0);
  saveCart(cart);
}

function updateCart() {
  const cart = getCart();
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const fab = document.querySelector(".cart-fab");
  const countEl = document.querySelector(".cart-count");
  const itemsEl = document.querySelector(".cart-items");
  const totalEl = document.querySelector(".cart-total strong");

  if (fab) {
    fab.classList.toggle("visible", count > 0);
    fab.setAttribute("aria-label", `Open bag with ${count} items`);
  }
  if (countEl) countEl.textContent = count;
  if (totalEl) totalEl.textContent = `₹${total.toLocaleString("en-IN")}`;

  if (itemsEl) {
    itemsEl.innerHTML = cart.length ? cart.map(item => `
      <div class="cart-item">
        <div class="cart-item-emoji">${item.image ? `<img src="${escapeHtml(item.image)}" alt="">` : escapeHtml(item.emoji)}</div>
        <div><h4>${escapeHtml(item.name)}</h4><small>₹${Number(item.price).toLocaleString("en-IN")}</small></div>
        <div class="qty-control">
          <button type="button" data-cart-action="minus" data-product-id="${item.id}" aria-label="Decrease quantity">−</button>
          <span>${item.quantity}</span>
          <button type="button" data-cart-action="plus" data-product-id="${item.id}" aria-label="Increase quantity">+</button>
        </div>
      </div>`).join("") : `<div class="cart-empty"><strong>Your bag is empty</strong><br>Add something fresh to get started.</div>`;
  }
}

function openCart() {
  document.querySelector(".cart-drawer")?.classList.add("open");
  document.querySelector(".cart-overlay")?.classList.add("open");
  document.body.classList.add("cart-open");
}

function closeCart() {
  document.querySelector(".cart-drawer")?.classList.remove("open");
  document.querySelector(".cart-overlay")?.classList.remove("open");
  document.body.classList.remove("cart-open");
}

function showToast(message) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function renderCartShell() {
  if (document.querySelector(".cart-drawer")) return;
  document.body.insertAdjacentHTML("beforeend", `
    <button class="cart-fab" type="button" aria-label="Open bag">Bag <span class="cart-count">0</span></button>
    <div class="cart-overlay"></div>
    <aside class="cart-drawer" aria-label="Shopping bag" aria-hidden="true">
      <div class="cart-head"><h3>Your bag</h3><button class="cart-close" type="button" aria-label="Close bag">×</button></div>
      <div class="cart-items"></div>
      <div class="cart-foot">
        <div class="cart-total"><span>Estimated total</span><strong>₹0</strong></div>
        <button class="btn btn-primary" type="button" id="checkout-btn" style="width:100%">Continue on WhatsApp</button>
      </div>
    </aside>
    <div class="toast" aria-live="polite"></div>
  `);
  document.querySelector(".cart-fab").addEventListener("click", openCart);
  document.querySelector(".cart-close").addEventListener("click", closeCart);
  document.querySelector(".cart-overlay").addEventListener("click", closeCart);
  document.querySelector(".cart-drawer").addEventListener("click", event => {
    const button = event.target.closest("[data-cart-action]");
    if (!button) return;
    const id = Number(button.dataset.productId);
    changeQuantity(id, button.dataset.cartAction === "plus" ? 1 : -1);
  });
  document.querySelector("#checkout-btn").addEventListener("click", () => {
    const cart = getCart();
    if (!cart.length) { showToast("Your bag is empty"); return; }
    const lines = cart.map(item => `${item.quantity} × ${item.name} (₹${item.price * item.quantity})`);
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const message = `Hello SR Enterprises! I would like to order:\n\n${lines.join("\n")}\n\nEstimated total: ₹${total}\nPlease confirm availability and delivery.`;
    window.open(`https://wa.me/917731022996?text=${encodeURIComponent(message)}`, "_blank", "noopener");
  });
  updateCart();
}

function loadProducts() {
  const grid = document.getElementById("products-grid");
  if (!grid) return;
  const products = getProducts();
  const isHome = document.body.dataset.page === "home";
  const catalog = document.body.dataset.page === "products";
  const display = isHome ? products.slice(0, 4) : products;

  function render(items) {
    grid.innerHTML = items.length ? items.map(p => `
      <article class="product-card">
        <div class="product-image ${escapeHtml(p.category)}">
          ${p.image ? `<img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy">` : `<span aria-hidden="true">${escapeHtml(p.emoji || "🧁")}</span>`}
          ${p.badge ? `<span class="product-badge">${escapeHtml(p.badge)}</span>` : ""}
        </div>
        <div class="product-info">
          <h3>${escapeHtml(p.name)}</h3>
          <p>${escapeHtml(p.description)}</p>
          <div class="product-footer">
            <div class="product-price">₹${Number(p.price).toLocaleString("en-IN")}<span>onwards</span></div>
            ${catalog ? `<button class="btn btn-primary btn-sm" type="button" data-add-product="${p.id}">Add to bag</button>` : `<a href="contact.html?product=${encodeURIComponent(p.name)}" class="btn btn-primary btn-sm">Inquire</a>`}
          </div>
        </div>
      </article>`).join("") : `<div class="empty-state">No products match your search.</div>`;
  }

  render(display);
  grid.addEventListener("click", event => {
    const button = event.target.closest("[data-add-product]");
    if (button) addToCart(Number(button.dataset.addProduct));
  });

  if (catalog) {
    const search = document.getElementById("product-search");
    const filterButtons = document.querySelectorAll(".filter-btn");
    let category = "all";
    const apply = () => {
      const term = (search?.value || "").trim().toLowerCase();
      render(products.filter(p => (category === "all" || p.category === category) && (`${p.name} ${p.description}`.toLowerCase().includes(term))));
    };
    search?.addEventListener("input", apply);
    filterButtons.forEach(button => button.addEventListener("click", () => {
      category = button.dataset.category;
      filterButtons.forEach(item => item.classList.remove("active"));
      button.classList.add("active");
      apply();
    }));
  }
}

function setupOrderForm() {
  const form = document.getElementById("order-form");
  if (!form) return;
  const requestedDate = form.querySelector("#requestedDate");
  if (requestedDate) {
    const today = new Date();
    const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    requestedDate.min = localToday;
  }
  const params = new URLSearchParams(window.location.search);
  const product = params.get("product");
  if (product) {
    const select = form.querySelector("#product");
    if (select) {
      const option = Array.from(select.options).find(item => item.value === product);
      if (option) option.selected = true;
      else select.add(new Option(product, product, true, true));
    }
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const formData = {
      id: Date.now(),
      name: form.name.value.trim(),
      phone: form.phone.value.trim(),
      email: form.email.value.trim(),
      product: form.product.value,
      quantity: Number(form.quantity.value),
      requestedDate: form.requestedDate?.value || "",
      message: form.message.value.trim(),
      date: new Date().toISOString(),
      status: "new"
    };
    let inquiries = [];
    try { inquiries = JSON.parse(localStorage.getItem("sr_inquiries") || "[]"); } catch (error) {}
    inquiries.unshift(formData);
    localStorage.setItem("sr_inquiries", JSON.stringify(inquiries));

    const success = document.getElementById("form-success");
    if (success) { success.style.display = "block"; success.textContent = "Thank you — your inquiry has been saved. For the fastest confirmation, continue on WhatsApp."; }
    const text = `Hello SR Enterprises! My name is ${formData.name}. I’m interested in ${formData.quantity} × ${formData.product}.${formData.requestedDate ? ` Preferred date: ${formData.requestedDate}.` : ""}${formData.message ? ` Details: ${formData.message}` : ""} Phone: ${formData.phone}.`;
    window.open(`https://wa.me/917731022996?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");
  toggle?.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => nav.classList.remove("open")));

  const current = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav a").forEach(link => {
    const href = link.getAttribute("href");
    if (href === current) link.classList.add("active");
  });
  document.querySelectorAll(".footer-bottom").forEach(item => {
    item.innerHTML = `© ${new Date().getFullYear()} SR Enterprises. All rights reserved.`;
  });

  renderCartShell();
  loadProducts();
  setupOrderForm();
});
