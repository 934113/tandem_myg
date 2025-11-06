let cart = [];
const countEl = document.getElementById('cart-count');
const panel = document.getElementById('cart-panel');
const itemsEl = document.getElementById('cart-items');
const totalEl = document.getElementById('cart-total');

// Cargar carrito desde localStorage
function loadCart() {
  try {
    const stored = localStorage.getItem('tm_cart');
    if (stored) cart = JSON.parse(stored);
  } catch(e) {
    console.error('Error al cargar carrito:', e);
    cart = [];
  }
}

// Guardar carrito en localStorage
function saveCart() {
  try {
    localStorage.setItem('tm_cart', JSON.stringify(cart));
  } catch(e) {
    console.error('Error al guardar carrito:', e);
  }
}

loadCart();

export function addToCart(product, personalization = null){
  const cartItem = {
    id: product.id,
    nombre: product.nombre || product.title,
    precio: parseFloat(product.precio || product.price || 0),
    imagen: product.imagen_principal || product.img,
    cantidad: 1,
    personalizacion: personalization || null
  };
  
  // Si hay personalización, calcular precio total
  if (personalization && personalization.totalPrice) {
    cartItem.precio = parseFloat(personalization.totalPrice);
  }
  
  const existing = cart.find(i => i.id === cartItem.id && JSON.stringify(i.personalizacion) === JSON.stringify(cartItem.personalizacion));
  if (existing) {
    existing.cantidad += 1;
  } else {
    cart.push(cartItem);
  }
  saveCart();
  renderCart();
}

export function renderCart(){
  const total = cart.reduce((s, i) => s + (parseFloat(i.precio) || 0) * (i.cantidad || i.qty || 1), 0);
  if (countEl) countEl.textContent = cart.reduce((s,i)=>s+(i.cantidad || i.qty || 1),0);
  if (itemsEl){
    itemsEl.innerHTML = cart.map((i, idx) => `
      <li>
        <img src="${i.imagen || i.img || 'assets/img/regalo1.jpg'}" alt="${i.nombre || i.title}" onerror="this.src='assets/img/regalo1.jpg'">
        <div style="flex:1">
          <div style="font-weight:600">${i.nombre || i.title}</div>
          <small>${i.cantidad || i.qty || 1} × $${parseFloat(i.precio || i.price || 0).toFixed(2)}</small>
          <div style="font-weight:700;margin-top:4px">Subtotal: $${(parseFloat(i.precio || i.price || 0) * (i.cantidad || i.qty || 1)).toFixed(2)}</div>
        </div>
        <button data-index="${idx}" class="btn btn-outline remove" style="min-width:36px">-</button>
      </li>
    `).join("");
    itemsEl.querySelectorAll('.remove').forEach(btn=>{
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-index'));
        if (idx >= 0 && idx < cart.length){
          cart[idx].cantidad = (cart[idx].cantidad || cart[idx].qty || 1) - 1;
          if (cart[idx].cantidad <= 0) cart.splice(idx, 1);
          saveCart();
          renderCart();
        }
      });
    });
  }
  if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
}

export function clearCart(){
  cart = [];
  saveCart();
  renderCart();
}

export function openCart(){ if(panel) panel.hidden = false; }
export function closeCart(){ if(panel) panel.hidden = true; }
