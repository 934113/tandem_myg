import "./modules/navbar.js";
import { products, renderProducts, loadProducts } from "./modules/products.js";
import { addToCart, openCart, closeCart, renderCart, clearCart } from "./modules/cart.js";
import { initContactForm } from "./modules/contact.js";
import { personalizationConfig } from "./modules/personalization-config.js";
import { loadSubproductos, convertSubproductosToConfig } from "./modules/subproductos-loader.js";

// openModalForProduct se define más abajo y se hace global

const grid = document.getElementById('products-grid');
if (grid) { 
  console.log('Grid encontrado, cargando productos...');
  loadProducts().then(() => {
    console.log('Productos cargados:', products.length);
    renderProducts(grid);
    console.log('Productos renderizados');
    // Re-observar cards después de renderizar
    setTimeout(() => {
      document.querySelectorAll('.product-card').forEach(c=> {
        const io = new IntersectionObserver((entries)=>{
          entries.forEach(e=>{
            if(e.isIntersecting){
              e.target.classList.add('reveal-in');
              io.unobserve(e.target);
            }
          });
        }, { threshold: 0.15 });
        io.observe(c);
      });
    }, 100);
  }).catch(err => {
    console.error('Error al cargar productos:', err);
  });
} else {
  console.warn('Grid de productos no encontrado');
}

(function(){
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting){
        e.target.classList.add('reveal-in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.product-card').forEach(c=> io.observe(c));
})();

let currentProductId = null;
let shippingCost = 0;
const ORIGIN = { lat: 16.542929, lng: -92.894213 };
let leafletReady = false;
let mapInst;
let routeLine;
const DELIVERY_BASE = 20;
const DELIVERY_PER_KM = 8;

const LOCAL_DESTS = {
  "Acala":                 { lat: 16.55343, lng: -92.80715, price: 50 },
  "Alfaro":                { lat: 16.57140, lng: -92.84820, price: 40 },
  "Cruz chiquita":         { lat: 16.53680, lng: -92.86480, price: 50 },
  "Rizo de oro":           { lat: 16.55960, lng: -92.91890, price: 70 },
  "Unión Buenavista":      { lat: 16.59020, lng: -92.94060, price: 90 },
  "Nuevo Vicente Guerrero":{ lat: 16.61210, lng: -92.90170, price: 80 },
  "Luis Echeverría Álvarez":{ lat:16.63100, lng: -92.87450, price:110 },
  "Javier López Moreno":   { lat: 16.60780, lng: -92.85850, price:100 }
};

let currentProduct = null;
let currentCategoriaId = null;

window.openModalForProduct = function openModalForProduct(id){
  console.log('openModalForProduct llamado con ID:', id, 'Tipo:', typeof id);
  const productId = Number(id);
  console.log('ID convertido a número:', productId);
  console.log('Productos cargados:', products.length);
  console.log('IDs de productos:', products.map(p => ({id: p.id, tipo: typeof p.id, nombre: p.nombre})));
  
  // Buscar producto por ID (comparar tanto como número como string)
  currentProduct = products.find(x => {
    const xId = Number(x.id);
    return xId === productId || x.id === productId || x.id === id;
  });
  
  if (!currentProduct) {
    console.error('Producto no encontrado:', id, 'Buscado como:', productId);
    console.error('Productos disponibles:', products.map(p => ({id: p.id, tipo: typeof p.id, nombre: p.nombre})));
    alert('Producto no encontrado. Por favor recarga la página. ID buscado: ' + id);
    return;
  }
  
  currentProductId = Number(currentProduct.id);
  
  console.log('Abriendo modal para producto:', currentProduct);
  
  currentCategoriaId = currentProduct.categoria_id || null;
  const modal = document.getElementById('custom-modal');
  if (!modal) {
    console.error('Modal custom-modal no encontrado en el DOM');
    alert('Error: Modal de personalización no encontrado');
    return;
  }
  
  const title = document.getElementById('modal-title');
  const img = document.getElementById('modal-img');
  const opts = document.getElementById('modal-options');
  const basePriceEl = document.getElementById('base-price-val');
  const extrasPriceEl = document.getElementById('extras-price-val');
  const totalPriceEl = document.getElementById('total-price-val');

  title.textContent = "Personalizar " + currentProduct.nombre;
  let imgUrl = currentProduct.imagen_principal || "assets/img/regalo1.jpg";
  // Normalizar URL de imagen
  if (imgUrl && imgUrl !== "assets/img/regalo1.jpg") {
    if (imgUrl.startsWith('http://localhost') || imgUrl.startsWith('https://')) {
      // Ya es URL completa
    } else if (imgUrl.startsWith('/')) {
      imgUrl = 'http://localhost' + imgUrl;
    } else if (!imgUrl.startsWith('assets/') && !imgUrl.startsWith('http')) {
      imgUrl = 'http://localhost/Tandem_MG_final/' + imgUrl.replace(/^\//, '');
    }
  }
  img.src = imgUrl;
  img.alt = currentProduct.nombre;

  opts.innerHTML = "<div class='muted'>Cargando opciones...</div>";
  
  // Cargar configuración base y luego subproductos desde BD
  const conf = personalizationConfig[currentCategoriaId] || { basePrice: currentProduct.precio, groups: [] };
  
  // Función para renderizar grupos
  function renderPersonalizationGroups(confToRender) {
    opts.innerHTML = "";
    if (!confToRender.groups || confToRender.groups.length === 0) {
      opts.innerHTML = '<div class="muted">No hay opciones de personalización disponibles</div>';
      return;
    }
    confToRender.groups.forEach((g, gi)=>{
    const group = document.createElement('div');
    group.className = 'option-group';
    group.dataset.groupIndex = gi;
    
    if (g.type === 'dulces-count') {
      group.innerHTML = `<div class="option-title">${g.title}</div>`;
      const wrapper = document.createElement('div');
      wrapper.style.display = 'flex';
      wrapper.style.alignItems = 'center';
      wrapper.style.gap = '10px';
      wrapper.style.flexWrap = 'wrap';
      
      const input = document.createElement('input');
      input.type = 'number';
      input.min = g.min;
      input.max = g.max;
      input.value = g.min;
      input.style.width = '80px';
      input.style.padding = '8px';
      input.dataset.groupIndex = gi;
      input.dataset.min = g.min;
      input.dataset.max = g.max;
      input.dataset.pricePerUnit = g.pricePerUnit;
      input.addEventListener('input', () => updatePrice());
      
      wrapper.appendChild(input);
      wrapper.appendChild(document.createTextNode(`dulces ($${g.pricePerUnit} por dulce adicional)`));
      group.appendChild(wrapper);
    } else if (g.type === 'file-upload') {
      group.innerHTML = `<div class="option-title">${g.title}</div>`;
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = g.accept || '*/*';
      input.multiple = g.multiple || false;
      input.style.marginTop = '8px';
      group.appendChild(input);
    } else if (g.type === 'file-upload-multiple') {
      if (g.hidden === true) group.style.display = 'none';
      if (g.showWhen) group.dataset.showWhen = JSON.stringify(g.showWhen);
      group.innerHTML = `<div class="option-title">${g.title}</div>`;
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = g.accept || '*/*';
      input.multiple = true;
      input.style.marginTop = '8px';
      const maxFiles = g.maxFiles || 10;
      input.addEventListener('change', (e) => {
        if (e.target.files.length > maxFiles) {
          alert(`Solo se pueden subir máximo ${maxFiles} imágenes`);
          e.target.value = '';
        }
      });
      group.appendChild(input);
    } else if (g.type === 'texto-decorativo') {
      group.style.display = 'none';
      group.dataset.showWhen = JSON.stringify(g.showWhen);
      group.innerHTML = `<div class="option-title">${g.title}</div>`;
      const textarea = document.createElement('textarea');
      textarea.placeholder = 'Escribe tu frase aquí (máximo 20 palabras)';
      textarea.style.width = '100%';
      textarea.style.padding = '8px';
      textarea.style.marginTop = '8px';
      textarea.rows = 3;
      textarea.maxLength = 500;
      const wordCount = document.createElement('div');
      wordCount.style.fontSize = '0.85rem';
      wordCount.style.color = '#666';
      wordCount.style.marginTop = '4px';
      textarea.addEventListener('input', () => {
        const words = textarea.value.trim().split(/\s+/).filter(w => w.length > 0);
        wordCount.textContent = `${words.length} / ${g.maxWords || 20} palabras`;
        if (words.length > (g.maxWords || 20)) {
          wordCount.style.color = '#d32f2f';
          const trimmed = words.slice(0, g.maxWords || 20).join(' ');
          textarea.value = trimmed;
        } else {
          wordCount.style.color = '#666';
        }
      });
      group.appendChild(textarea);
      group.appendChild(wordCount);
    } else if (g.type === 'descripcion-invitacion') {
      group.innerHTML = `<div class="option-title">${g.title}</div>`;
      const textarea = document.createElement('textarea');
      textarea.placeholder = g.placeholder || 'Describe cómo quieres tu invitación...';
      textarea.style.width = '100%';
      textarea.style.padding = '8px';
      textarea.style.marginTop = '8px';
      textarea.rows = 4;
      group.appendChild(textarea);
    } else if (g.type === 'texto-dedicatoria') {
      if (g.hidden === true) group.style.display = 'none';
      if (g.showWhen) group.dataset.showWhen = JSON.stringify(g.showWhen);
      group.innerHTML = `<div class="option-title">${g.title}</div>`;
      const textarea = document.createElement('textarea');
      textarea.placeholder = g.placeholder || 'Escribe tu dedicatoria aquí...';
      textarea.style.width = '100%';
      textarea.style.padding = '8px';
      textarea.style.marginTop = '8px';
      textarea.rows = 4;
      group.appendChild(textarea);
    } else if (g.type === 'quantity') {
      group.style.display = 'none';
      group.dataset.showWhen = JSON.stringify(g.showWhen);
      group.innerHTML = `<div class="option-title">${g.title}</div>`;
      const input = document.createElement('input');
      input.type = 'number';
      input.min = g.min || 1;
      input.value = g.min || 1;
      input.style.width = '100px';
      input.style.padding = '8px';
      input.dataset.groupIndex = gi;
      input.dataset.extraPrice = g.extraPrice;
      input.addEventListener('input', () => updatePrice());
      group.appendChild(input);
    } else if (g.type === 'invitation-custom') {
      group.innerHTML = `<div class="option-title">${g.title}</div>`;
      g.fields.forEach(field => {
        const wrapper = document.createElement('div');
        wrapper.style.marginTop = '10px';
        const label = document.createElement('label');
        label.textContent = field.label + ': ';
        label.style.display = 'block';
        label.style.marginBottom = '4px';
        wrapper.appendChild(label);
        
        if (field.type === 'select') {
          const select = document.createElement('select');
          select.style.width = '100%';
          select.style.padding = '8px';
          field.options.forEach(opt => {
            const option = document.createElement('option');
            option.value = opt;
            option.textContent = opt;
            select.appendChild(option);
          });
          wrapper.appendChild(select);
        } else if (field.type === 'textarea') {
          const textarea = document.createElement('textarea');
          textarea.style.width = '100%';
          textarea.style.padding = '8px';
          textarea.rows = 4;
          wrapper.appendChild(textarea);
        } else if (field.type === 'color') {
          const input = document.createElement('input');
          input.type = 'color';
          input.style.width = '100%';
          input.style.height = '40px';
          wrapper.appendChild(input);
        } else if (field.type === 'file') {
          const input = document.createElement('input');
          input.type = 'file';
          input.accept = field.accept || '*/*';
          input.multiple = field.multiple || false;
          wrapper.appendChild(input);
        }
        group.appendChild(wrapper);
      });
    } else {
      group.innerHTML = '<div class="option-title">'+g.title+'</div>';
      const chips = document.createElement('div'); 
      chips.className='chips';
      g.options.forEach((opt, oi)=>{
        const b = document.createElement('button');
        b.type='button'; 
        b.className='chip';
        b.textContent = opt.label + (opt.price? ` (+$${opt.price})`:"");
        b.dataset.price = opt.price||0; 
        b.dataset.group=gi; 
        b.dataset.type=g.type;
        b.dataset.personalizable = opt.personalizable ? 'true' : 'false';
        b.addEventListener('click', ()=>{
          if(g.type==='single'){ 
            chips.querySelectorAll('.chip').forEach(x=>x.classList.remove('active')); 
            b.classList.add('active');
            // Mostrar/ocultar campos de cantidad si es necesario
            if (opt.requiresQuantity) {
              opts.querySelectorAll('[data-group-index]').forEach(el => {
                const groupEl = el.closest('.option-group');
                if (groupEl && groupEl.dataset.showWhen) {
                  const showWhen = JSON.parse(groupEl.dataset.showWhen);
                  if (showWhen.group === gi && showWhen.option === oi) {
                    groupEl.style.display = 'block';
                  }
                }
              });
            }
          } else{ 
            b.classList.toggle('active');
            if (opt.personalizable && b.classList.contains('active')) {
              // Mostrar campos de personalización para cuadro/tarjeta
              opts.querySelectorAll('.option-group').forEach(og => {
                if (og.dataset.showWhen) {
                  const showWhen = JSON.parse(og.dataset.showWhen);
                  if (showWhen.extra === opt.label) {
                    og.style.display = 'block';
                  }
                }
              });
            } else if (opt.personalizable && !b.classList.contains('active')) {
              // Ocultar campos cuando se deselecciona
              opts.querySelectorAll('.option-group').forEach(og => {
                if (og.dataset.showWhen) {
                  const showWhen = JSON.parse(og.dataset.showWhen);
                  if (showWhen.extra === opt.label) {
                    og.style.display = 'none';
                  }
                }
              });
            } else if (opt.requiereTexto && b.classList.contains('active')) {
              // Mostrar campo de texto decorativo
              opts.querySelectorAll('.option-group').forEach(og => {
                if (og.dataset.showWhen) {
                  const showWhen = JSON.parse(og.dataset.showWhen);
                  if (showWhen.group === gi && showWhen.option === oi) {
                    og.style.display = 'block';
                  }
                }
              });
            }
            if (!b.classList.contains('active')) {
              // Ocultar campos cuando se deselecciona
              if (opt.requiereTexto) {
                opts.querySelectorAll('.option-group').forEach(og => {
                  if (og.dataset.showWhen) {
                    const showWhen = JSON.parse(og.dataset.showWhen);
                    if (showWhen.group === gi) {
                      og.style.display = 'none';
                    }
                  }
                });
              }
            }
          }
          updatePrice();
        });
        chips.appendChild(b);
        if(g.type==='single' && oi===0) {
          b.classList.add('active');
          if (opt.requiresQuantity) {
            opts.querySelectorAll('[data-group-index]').forEach(el => {
              const groupEl = el.closest('.option-group');
              if (groupEl && groupEl.dataset.showWhen) {
                const showWhen = JSON.parse(groupEl.dataset.showWhen);
                if (showWhen.group === gi && showWhen.option === oi) {
                  groupEl.style.display = 'block';
                }
              }
            });
          }
        }
      });
      group.appendChild(chips);
    }
    opts.appendChild(group);
  });
  
    const basePrice = confToRender.basePrice || currentProduct.precio || 0;
    basePriceEl.textContent = `$${basePrice}`;

    function extrasSum(){
      let sum = 0;
      opts.querySelectorAll('.chip.active').forEach(ch=> sum += Number(ch.dataset.price||0));
      
      // Dulces adicionales
      opts.querySelectorAll('input[data-price-per-unit]').forEach(inp => {
        const count = Number(inp.value) || 0;
        const min = Number(inp.dataset.min) || 0;
        const pricePerUnit = Number(inp.dataset.pricePerUnit) || 0;
        if (count > min) sum += (count - min) * pricePerUnit;
      });
      
      // Cantidad extra (invitaciones)
      opts.querySelectorAll('input[data-extra-price]').forEach(inp => {
        const qty = Number(inp.value) || 1;
        const extraPrice = Number(inp.dataset.extraPrice) || 0;
        if (qty > 1) sum += (qty - 1) * extraPrice;
      });
      
      return sum;
    }
    
    window.updatePrice = function(){
      const extras = extrasSum() + shippingCost;
      extrasPriceEl.textContent = `$${extras}`;
      const basePrice = confToRender.basePrice || currentProduct.precio || 0;
      totalPriceEl.textContent = `$${basePrice + extras}`;
    }
    
    shippingCost = 0;
    updatePrice();
  }
  
  // Para arreglos (categoria 1) y regalos temporada (categoria 6), cargar subproductos dinámicamente
  if (currentCategoriaId == 1 || currentCategoriaId == 6) {
    loadSubproductos(currentCategoriaId).then(subproductos => {
      const config = convertSubproductosToConfig(subproductos);
      
      // Actualizar grupos con datos de BD
      const updatedConf = { ...conf };
      updatedConf.groups = conf.groups.map(g => {
        if (g.type === 'dulces-count') {
          // Mantener el tipo dulces-count
          return g;
        } else if (g.title === 'Extras') {
          // Solo extras, excluyendo tipos de arreglo
          return {
            ...g,
            options: config.extras.length > 0 ? config.extras : g.options
          };
        } else if (g.title === 'Tipo de Arreglo') {
          // Usar tipos_arreglo de la BD
          if (config.tipos_arreglo.length > 0) {
            return {
              ...g,
              options: config.tipos_arreglo
            };
          }
        }
        return g;
      });
      
      renderPersonalizationGroups(updatedConf);
    }).catch(err => {
      console.error('Error al cargar subproductos:', err);
      renderPersonalizationGroups(conf);
    });
  } else {
    renderPersonalizationGroups(conf);
  }

  modal.hidden = false;
  document.body.style.overflow = 'hidden';
};
function closeModal(){
  const modal = document.getElementById('custom-modal');
  modal.hidden = true; document.body.style.overflow = '';
}
// Función para manejar clicks en botones personalizar
function handlePersonalizarClick(e) {
  // Buscar el botón personalizar (puede ser el botón o un elemento dentro)
  const btn = e.target.closest('.personalizar');
  if (!btn) return false;
  
  e.preventDefault();
  e.stopPropagation();
  const id = btn.getAttribute('data-id');
  console.log('Click en personalizar, ID:', id, 'Productos cargados:', products.length);
  
  if (!id) {
    console.error('No se encontró ID del producto');
    alert('Error: No se pudo identificar el producto');
    return true;
  }
  
  // Verificar si hay usuario logueado
  function getStoredUser(){
    try { 
      const stored = localStorage.getItem('tm_user');
      return stored ? JSON.parse(stored) : null;
    } catch(e) { 
      console.error('Error al leer usuario:', e);
      return null; 
    }
  }
  
  const user = (window.TMAuth && window.TMAuth.getUser ? window.TMAuth.getUser() : null) || getStoredUser();
  console.log('Usuario:', user);
  
  if (!user) {
    // Abrir modal de login
    const loginModal = document.getElementById('loginModal');
    if (loginModal) {
      loginModal.style.display = 'block';
      document.body.style.overflow = 'hidden';
      // Guardar callback para después del login
      window._pendingPersonalization = id;
      console.log('Modal de login abierto, personalización pendiente:', id);
    } else {
      alert('Por favor inicia sesión para personalizar productos');
    }
    return true;
  }
  
  // Usuario logueado, abrir modal de personalización
  console.log('Abriendo modal de personalización para producto:', id);
  
  // Si los productos no están cargados, cargarlos primero
  if (products.length === 0) {
    console.log('Productos no cargados, cargando...');
    loadProducts().then(() => {
      console.log('Productos cargados después del click:', products.length);
      if (typeof window.openModalForProduct === 'function') {
        window.openModalForProduct(id);
      }
    }).catch(err => {
      console.error('Error al cargar productos:', err);
      alert('Error al cargar productos. Por favor recarga la página.');
    });
    return true;
  }
  
  if (typeof window.openModalForProduct === 'function') {
    window.openModalForProduct(id);
  } else {
    console.error('openModalForProduct no está definido aún');
    // Esperar un momento y reintentar
    setTimeout(() => {
      if (typeof window.openModalForProduct === 'function') {
        window.openModalForProduct(id);
      } else {
        alert('Error: No se puede abrir el modal de personalización. Por favor recarga la página.');
      }
    }, 100);
  }
  return true;
}

// Listener delegado para botones de personalizar (funciona con elementos dinámicos)
console.log('Registrando listener de click para botones personalizar');
document.addEventListener('click', (e) => {
  // Intentar manejar click en personalizar
  if (handlePersonalizarClick(e)) {
    return;
  }
  
  // Cerrar modal
  if (e.target.id==='modal-close' || e.target.classList.contains('modal-backdrop')) {
    closeModal();
  }
});

// Re-renderizar productos cuando se agregan desde admin
window.addEventListener('tm-products-updated', () => {
  loadProducts().then(() => {
    if (grid) renderProducts(grid);
  });
});

document.getElementById('add-to-cart')?.addEventListener('click', ()=>{
  if (currentProductId == null || !currentProduct) return;
  
  // Capturar personalización
  const personalization = {
    producto_id: currentProduct.id,
    categoria_id: currentCategoriaId,
    opciones: {},
    totalPrice: 0
  };
  
  // Capturar todas las opciones seleccionadas
  const opts = document.getElementById('modal-options');
  if (opts) {
    // Chips seleccionados
    opts.querySelectorAll('.chip.active').forEach(chip => {
      const label = chip.textContent.split(' (+$')[0]; // Remover precio del texto
      personalization.opciones[label] = {
        precio: parseFloat(chip.dataset.price || 0)
      };
    });
    
    // Dulces
    opts.querySelectorAll('input[data-price-per-unit]').forEach(inp => {
      const count = Number(inp.value) || 0;
      personalization.opciones.dulces = count;
    });
    
    // Cantidad (invitaciones)
    opts.querySelectorAll('input[data-extra-price]').forEach(inp => {
      const qty = Number(inp.value) || 1;
      personalization.opciones.cantidad = qty;
    });
    
    // Archivos subidos
    opts.querySelectorAll('input[type="file"]').forEach(inp => {
      if (inp.files && inp.files.length > 0) {
        const fileNames = Array.from(inp.files).map(f => f.name);
        personalization.opciones.archivos = fileNames;
      }
    });
    
    // Textos personalizados (descripciones, dedicatorias, texto decorativo)
    opts.querySelectorAll('textarea').forEach(ta => {
      if (ta.value.trim()) {
        const groupTitle = ta.closest('.option-group')?.querySelector('.option-title')?.textContent || '';
        let key = 'descripcion';
        if (groupTitle.includes('dedicatoria') || groupTitle.includes('Dedicatoria')) {
          key = 'dedicatoria';
        } else if (groupTitle.includes('invitación') || groupTitle.includes('Invitación')) {
          key = 'descripcion_invitacion';
        } else if (groupTitle.includes('decorativo') || groupTitle.includes('Decorativo')) {
          key = 'texto_decorativo';
        } else {
          key = groupTitle.toLowerCase().replace(/\s+/g, '_') || 'descripcion';
        }
        personalization.opciones[key] = ta.value.trim();
      }
    });
    
    // Contador de palabras para texto decorativo
    opts.querySelectorAll('.option-group').forEach(og => {
      const wordCount = og.querySelector('div[style*="font-size"]');
      if (wordCount && og.querySelector('textarea')?.value.trim()) {
        const textarea = og.querySelector('textarea');
        const words = textarea.value.trim().split(/\s+/).filter(w => w.length > 0);
        if (words.length > 0) {
          personalization.opciones['texto_decorativo'] = textarea.value.trim();
        }
      }
    });
  }
  
  // Calcular precio total
  const basePrice = personalizationConfig[currentCategoriaId]?.basePrice || currentProduct.precio || 0;
  let extras = 0;
  Object.values(personalization.opciones).forEach(opt => {
    if (typeof opt === 'object' && opt.precio) extras += opt.precio;
  });
  personalization.totalPrice = basePrice + extras + shippingCost;
  
  addToCart(currentProduct, personalization);
  closeModal();
  openCart();
  renderCart();
});

// Botón de checkout del carrito
document.getElementById('cart-checkout')?.addEventListener('click', async () => {
  const cart = (() => {
    try {
      const stored = localStorage.getItem('tm_cart');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  })();
  
  if (cart.length === 0) {
    alert('Tu carrito está vacío');
    return;
  }
  
  // Obtener usuario logueado
  const user = (window.TMAuth && window.TMAuth.getUser ? window.TMAuth.getUser() : null) || 
                (() => { try { return JSON.parse(localStorage.getItem('tm_user') || 'null'); } catch { return null; } })();
  
  if (!user || !user.id) {
    alert('Por favor inicia sesión para realizar un pedido');
    return;
  }
  
  // Calcular total
  const total = cart.reduce((s, i) => s + (parseFloat(i.precio || i.price || 0) * (i.cantidad || i.qty || 1)), 0);
  
  // Preparar datos del pedido
  const pedidoData = {
    usuario_id: user.id,
    total: total,
    items: cart.map(item => ({
      producto_id: item.id,
      cantidad: item.cantidad || item.qty || 1,
      precio: parseFloat(item.precio || item.price || 0),
      personalizacion: item.personalizacion || null
    }))
  };
  
  // Guardar pedido en la base de datos
  try {
    const response = await fetch('http://localhost/Tandem_MG_final/pedidos_guardar.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(pedidoData)
    });
    
    const result = await response.json();
    
    if (!response.ok || !result.ok) {
      throw new Error(result.mensaje || 'Error al guardar pedido');
    }
    
    console.log('Pedido guardado:', result.pedido_id);
    
    // Generar mensaje para WhatsApp
    let mensaje = 'Hola Tandem M&G, quiero realizar el siguiente pedido:\n\n';
    mensaje += `Pedido #${result.pedido_id}\n\n`;
    
    cart.forEach((item, idx) => {
      mensaje += `${idx + 1}. ${item.nombre || item.title}\n`;
      mensaje += `   Cantidad: ${item.cantidad || item.qty || 1}\n`;
      mensaje += `   Precio unitario: $${parseFloat(item.precio || item.price || 0).toFixed(2)}\n`;
      mensaje += `   Subtotal: $${(parseFloat(item.precio || item.price || 0) * (item.cantidad || item.qty || 1)).toFixed(2)}\n`;
      if (item.personalizacion && Object.keys(item.personalizacion.opciones || {}).length > 0) {
        mensaje += `   Personalización:\n`;
        Object.entries(item.personalizacion.opciones).forEach(([key, value]) => {
          if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
            mensaje += `     - ${key}: +$${value.precio || 0}\n`;
          } else if (Array.isArray(value)) {
            mensaje += `     - ${key}: ${value.join(', ')}\n`;
          } else {
            mensaje += `     - ${key}: ${value}\n`;
          }
        });
      }
      mensaje += '\n';
    });
    
    mensaje += `Total: $${total.toFixed(2)}\n\n`;
    mensaje += `Cliente: ${user.name || user.nombre}\n`;
    mensaje += `Email: ${user.email || user.correo}\n\n`;
    mensaje += 'Por favor confirmen disponibilidad y método de pago.';
    
    // Guardar el mensaje en localStorage como respaldo
    localStorage.setItem('tm_last_whatsapp_msg', mensaje);
    localStorage.setItem('tm_last_pedido_id', result.pedido_id);
    
    // Detectar si es móvil para usar el protocolo apropiado
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    // Construir URL de WhatsApp
    const phoneNumber = '529612713310';
    const encodedMessage = encodeURIComponent(mensaje);
    let whatsappUrl;
    
    if (isMobile) {
      // En móvil, usar protocolo whatsapp:// para abrir la app directamente
      whatsappUrl = `whatsapp://send?phone=${phoneNumber}&text=${encodedMessage}`;
    } else {
      // En desktop, usar wa.me que abre WhatsApp Web
      whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
    }
    
    // Mostrar modal con el mensaje para que el usuario pueda copiarlo si es necesario
    const modalDiv = document.createElement('div');
    modalDiv.id = 'whatsapp-modal';
    const backdrop = document.createElement('div');
    backdrop.className = 'whatsapp-modal-backdrop';
    backdrop.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:2000;display:flex;align-items:center;justify-content:center;padding:20px';
    
    const content = document.createElement('div');
    content.className = 'whatsapp-modal-content';
    content.style.cssText = 'background:#fff;border-radius:12px;padding:24px;max-width:500px;width:100%;max-height:80vh;overflow-y:auto';
    
    const title = document.createElement('h3');
    title.textContent = '¡Pedido creado exitosamente!';
    title.style.cssText = 'margin:0 0 16px;color:#333';
    
    const description = document.createElement('p');
    description.textContent = 'Se abrirá WhatsApp con tu mensaje. Si el mensaje no aparece al abrir WhatsApp, cópialo desde aquí:';
    description.style.cssText = 'margin:0 0 16px;color:#666';
    
    const textarea = document.createElement('textarea');
    textarea.id = 'whatsapp-msg-copy';
    textarea.readOnly = true;
    textarea.value = mensaje;
    textarea.style.cssText = 'width:100%;min-height:200px;padding:12px;border:1px solid #ddd;border-radius:8px;font-family:monospace;font-size:13px;resize:vertical;margin-bottom:16px';
    
    const buttonsDiv = document.createElement('div');
    buttonsDiv.style.cssText = 'display:flex;gap:12px;justify-content:flex-end';
    
    const copyBtn = document.createElement('button');
    copyBtn.id = 'copy-whatsapp-msg';
    copyBtn.className = 'btn btn-outline';
    copyBtn.textContent = 'Copiar Mensaje';
    copyBtn.style.cssText = 'padding:10px 20px';
    
    const openBtn = document.createElement('button');
    openBtn.id = 'open-whatsapp-btn';
    openBtn.className = 'btn btn-primary';
    openBtn.textContent = 'Abrir WhatsApp';
    openBtn.style.cssText = 'padding:10px 20px';
    
    buttonsDiv.appendChild(copyBtn);
    buttonsDiv.appendChild(openBtn);
    content.appendChild(title);
    content.appendChild(description);
    content.appendChild(textarea);
    content.appendChild(buttonsDiv);
    backdrop.appendChild(content);
    modalDiv.appendChild(backdrop);
    document.body.appendChild(modalDiv);
    
    // Botón copiar mensaje
    document.getElementById('copy-whatsapp-msg')?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(mensaje);
        const btn = document.getElementById('copy-whatsapp-msg');
        const originalText = btn.textContent;
        btn.textContent = '✓ Copiado';
        btn.style.background = '#10b981';
        btn.style.color = '#fff';
        setTimeout(() => {
          btn.textContent = originalText;
          btn.style.background = '';
          btn.style.color = '';
        }, 2000);
      } catch (err) {
        // Fallback para navegadores antiguos
        const textarea = document.getElementById('whatsapp-msg-copy');
        textarea.select();
        try {
          document.execCommand('copy');
          alert('Mensaje copiado al portapapeles');
        } catch (e) {
          alert('No se pudo copiar. Por favor selecciona y copia el texto manualmente.');
        }
      }
    });
    
    // Botón abrir WhatsApp
    document.getElementById('open-whatsapp-btn')?.addEventListener('click', () => {
      if (isMobile) {
        // En móvil, usar protocolo whatsapp:// para abrir la app directamente
        window.location.href = whatsappUrl;
      } else {
        // En desktop, abrir en nueva pestaña
        window.open(whatsappUrl, '_blank');
      }
      // Cerrar modal después de abrir WhatsApp
      setTimeout(() => {
        modalDiv.remove();
        clearCart();
        closeCart();
      }, 500);
    });
    
    // Cerrar modal al hacer clic fuera
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        modalDiv.remove();
        clearCart();
        closeCart();
      }
    });
    
    // Auto-abrir WhatsApp después de 3 segundos si el usuario no interactúa
    setTimeout(() => {
      if (document.body.contains(modalDiv)) {
        document.getElementById('open-whatsapp-btn')?.click();
      }
    }, 3000);
    
  } catch (error) {
    console.error('Error al guardar pedido:', error);
    alert('Error al guardar el pedido: ' + error.message + '\n\n¿Deseas continuar con WhatsApp de todas formas?');
    
    // Si el usuario acepta, abrir WhatsApp de todas formas
    if (confirm('¿Abrir WhatsApp de todas formas?')) {
      let mensaje = 'Hola Tandem M&G, quiero realizar el siguiente pedido:\n\n';
      cart.forEach((item, idx) => {
        mensaje += `${idx + 1}. ${item.nombre || item.title}\n`;
        mensaje += `   Cantidad: ${item.cantidad || item.qty || 1}\n`;
        mensaje += `   Precio unitario: $${parseFloat(item.precio || item.price || 0).toFixed(2)}\n`;
        mensaje += `   Subtotal: $${(parseFloat(item.precio || item.price || 0) * (item.cantidad || item.qty || 1)).toFixed(2)}\n\n`;
      });
      mensaje += `Total: $${total.toFixed(2)}\n\n`;
      mensaje += `Cliente: ${user.name || user.nombre}\n`;
      mensaje += `Email: ${user.email || user.correo}\n`;
      
      // Guardar mensaje como respaldo
      localStorage.setItem('tm_last_whatsapp_msg', mensaje);
      
      const whatsappUrl = `https://wa.me/529612713310?text=${encodeURIComponent(mensaje)}`;
      window.location.href = whatsappUrl;
    }
  }
});

function initDeliveryMap(){
  if (leafletReady) return; leafletReady = true;
  mapInst = L.map('delivery-map', {dragging:false, scrollWheelZoom:false, doubleClickZoom:false, boxZoom:false, keyboard:false, zoomControl:true, touchZoom:false}).setView([ORIGIN.lat, ORIGIN.lng], 12);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19}).addTo(mapInst);
  L.marker([ORIGIN.lat, ORIGIN.lng]).addTo(mapInst).bindPopup('Origen (Col. 20 de Noviembre)');
  const sel = document.getElementById('local-dest');
  if (sel){
    sel.addEventListener('change', ()=>{
      const name = sel.value;
      if (!name){ resetRoute(); return; }
      const d = LOCAL_DESTS[name];
      computeShipping(d.lat, d.lng, d.price);
      drawRouteAndAnimate(d.lat, d.lng, /*withTruck*/ false); // solo flecha por ahora
      setDeliveryTexts(name, `$${shippingCost}`);
      mapInst.fitBounds([[ORIGIN.lat, ORIGIN.lng], [d.lat, d.lng]], {padding:[30,30]});
    });
  }
}
function resetRoute(){
  if (routeLine){ mapInst.removeLayer(routeLine); routeLine=null; }
  shippingCost = 0;
  setDeliveryTexts('—', '$0');
  if (typeof updatePrice==='function') updatePrice();
}
function setDeliveryTexts(destText, costText){
  document.getElementById('delivery-dest').textContent = destText;
  document.getElementById('delivery-cost').textContent = costText;
}
function haversine(a,b){ const toRad=d=>d*Math.PI/180,R=6371;
  const dLat=toRad(b.lat-a.lat), dLng=toRad(b.lng-a.lng);
  const lat1=toRad(a.lat), lat2=toRad(b.lat);
  const h=Math.sin(dLat/2)**2+Math.cos(lat1)*Math.cos(lat2)*Math.sin(dLng/2)**2;
  return 2*R*Math.asin(Math.sqrt(h));
}
function computeShipping(lat, lng, fixedPrice){
  if (fixedPrice != null){ shippingCost = fixedPrice; }
  else{
    const km = haversine(ORIGIN, {lat, lng});
    const kmRound = Math.round(km*10)/10;
    shippingCost = Math.round(DELIVERY_BASE + kmRound*DELIVERY_PER_KM);
  }
  if (typeof updatePrice==='function') updatePrice();
}
function drawRouteAndAnimate(lat, lng, withTruck){
  if (routeLine){ mapInst.removeLayer(routeLine); }
  const origin = L.latLng(ORIGIN.lat, ORIGIN.lng);
  const dest = L.latLng(lat, lng);
  routeLine = L.polyline([origin, dest], { color:'#D05386', weight:4, opacity:.9 }).addTo(mapInst);
  if(!withTruck) return;
}
document.getElementById('calc-delivery')?.addEventListener('click', ()=>{
  const panel = document.getElementById('delivery-panel');
  panel.style.display = (panel.style.display==='block') ? 'none' : 'block';
  if (panel.style.display === 'block'){ setTimeout(()=> initDeliveryMap(), 50); }
});
const cartBtn = document.getElementById('cart-btn');
const cartClose = document.getElementById('cart-close');
if (cartBtn) cartBtn.addEventListener('click', () => { openCart(); renderCart(); });
if (cartClose) cartClose.addEventListener('click', () => closeCart());

function updateCartVisibility(){
  if (!cartBtn) return;
  const user = window.TMAuth && window.TMAuth.getUser ? window.TMAuth.getUser() : null;
  cartBtn.style.display = user ? 'inline-flex' : 'none';
}
updateCartVisibility();
window.addEventListener('tm-auth-changed', updateCartVisibility);
initContactForm();
