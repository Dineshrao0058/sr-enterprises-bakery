/* Public demo admin panel; data is stored in this browser only. */
let dashboardInitialized = false;

document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('login-form');
  loginForm?.addEventListener('submit', event => {
    event.preventDefault();
    showDashboard();
  });

  const logoutBtn = document.getElementById('logout-btn');
  logoutBtn?.addEventListener('click', event => {
    event.preventDefault();
    showLogin();
  });

  document.getElementById('inquiries-body')?.addEventListener('click', event => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const id = Number(button.dataset.id);
    if (button.dataset.action === 'done') markDone(id);
    if (button.dataset.action === 'delete-inquiry') deleteInquiry(id);
  });
  document.getElementById('products-body')?.addEventListener('click', event => {
    const button = event.target.closest('[data-action="delete-product"]');
    if (button) deleteProduct(Number(button.dataset.id));
  });
});

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
  })[char]);
}

function showLogin() {
  document.getElementById('login-screen').style.display = 'flex';
  document.getElementById('admin-dashboard').style.display = 'none';
}

function showDashboard() {
  document.getElementById('login-screen').style.display = 'none';
  document.getElementById('admin-dashboard').style.display = 'flex';
  if (dashboardInitialized) return;
  dashboardInitialized = true;
  loadStats();
  loadInquiries();
  loadProductsAdmin();
  setupProductForm();
}

function loadStats() {
  const products = readStoredArray('sr_products');
  const inquiries = readStoredArray('sr_inquiries');
  const newOnes = inquiries.filter(i => i.status === 'new').length;

  document.getElementById('stat-products').textContent = products.length;
  document.getElementById('stat-inquiries').textContent = inquiries.length;
  document.getElementById('stat-new').textContent = newOnes;
}

function readStoredArray(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? value : [];
  } catch (error) {
    console.error(`Could not read ${key} from browser storage.`, error);
    return [];
  }
}

function loadInquiries() {
  const tbody = document.getElementById('inquiries-body');
  if (!tbody) return;

  const inquiries = readStoredArray('sr_inquiries');

  if (inquiries.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:#999;">No inquiries yet</td></tr>`;
    return;
  }

  tbody.innerHTML = inquiries.map(inq => `
    <tr>
      <td>${escapeHtml(inq.date)}</td>
      <td><strong>${escapeHtml(inq.name)}</strong><br><small>${escapeHtml(inq.phone)}</small></td>
      <td>${escapeHtml(inq.email || '—')}</td>
      <td>${escapeHtml(inq.product)} × ${escapeHtml(inq.quantity)}</td>
      <td>${escapeHtml(inq.message || '—')}</td>
      <td><span class="badge ${inq.status === 'new' ? 'badge-new' : 'badge-done'}">${escapeHtml(inq.status)}</span></td>
      <td>
        ${inq.status === 'new' 
          ? `<button class="btn btn-primary btn-sm" data-action="done" data-id="${escapeHtml(inq.id)}">Mark Done</button>` 
          : ''}
        <button class="btn btn-danger btn-sm" data-action="delete-inquiry" data-id="${escapeHtml(inq.id)}">Delete</button>
      </td>
    </tr>
  `).join('');
}

function markDone(id) {
  let inquiries = readStoredArray('sr_inquiries');
  inquiries = inquiries.map(i => Number(i.id) === id ? {...i, status: 'done'} : i);
  localStorage.setItem('sr_inquiries', JSON.stringify(inquiries));
  loadInquiries();
  loadStats();
}

function deleteInquiry(id) {
  if (!confirm('Delete this inquiry?')) return;
  let inquiries = readStoredArray('sr_inquiries');
  inquiries = inquiries.filter(i => Number(i.id) !== id);
  localStorage.setItem('sr_inquiries', JSON.stringify(inquiries));
  loadInquiries();
  loadStats();
}

function loadProductsAdmin() {
  const tbody = document.getElementById('products-body');
  if (!tbody) return;

  const products = readStoredArray('sr_products');

  if (products.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:#999;">No products yet</td></tr>`;
    return;
  }

  tbody.innerHTML = products.map(p => `
    <tr>
      <td>${p.image ? `<img src="${escapeHtml(p.image)}" alt="" style="width:52px;height:52px;object-fit:cover;border-radius:8px;">` : `<span style="font-size:1.4rem;">${escapeHtml(p.emoji || '🧁')}</span>`}</td>
      <td><strong>${escapeHtml(p.name)}</strong><br><small>${escapeHtml(String(p.description || '').substring(0, 50))}...</small></td>
      <td>₹${escapeHtml(p.price)}</td>
      <td>${escapeHtml(p.category)}</td>
      <td>
        <button class="btn btn-danger btn-sm" data-action="delete-product" data-id="${escapeHtml(p.id)}">Delete</button>
      </td>
    </tr>
  `).join('');
}

function setupProductForm() {
  const form = document.getElementById('product-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const products = readStoredArray('sr_products');
    const newProduct = {
      id: Date.now(),
      name: form.pname.value.trim(),
      description: form.pdesc.value.trim(),
      price: parseInt(form.pprice.value) || 0,
      category: form.pcategory.value,
      badge: form.pbadge.value.trim() || null,
      emoji: form.pemoji.value.trim() || '🧁',
      image: form.pimage.value.trim() || ''
    };

    products.push(newProduct);
    localStorage.setItem('sr_products', JSON.stringify(products));

    form.reset();
    loadProductsAdmin();
    loadStats();
    alert('Product added successfully!');
  });
}

function deleteProduct(id) {
  if (!confirm('Delete this product?')) return;
  let products = readStoredArray('sr_products');
  products = products.filter(p => Number(p.id) !== id);
  localStorage.setItem('sr_products', JSON.stringify(products));
  loadProductsAdmin();
  loadStats();
}
