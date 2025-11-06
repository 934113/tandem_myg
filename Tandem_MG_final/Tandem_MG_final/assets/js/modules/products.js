export let products = [];

export async function loadProducts(){
  try {
    const res = await fetch('http://localhost/Tandem_MG_final/productos_lista.php');
    const json = await res.json();
    products = Array.isArray(json) ? json.filter(p => p.existencia > 0 || p.existencia === null) : [];
    // Asegurar que los IDs sean números
    products = products.map(p => ({ ...p, id: Number(p.id) }));
    console.log('Productos cargados y normalizados:', products.length, products.map(p => ({id: p.id, tipo: typeof p.id, nombre: p.nombre})));
    return products;
  } catch(e) {
    console.error('Error al cargar productos', e);
    return [];
  }
}

export function renderProducts(container){
  if (!products.length) {
    container.innerHTML = '<p class="muted">Cargando productos...</p>';
    loadProducts().then(() => renderProducts(container));
    return;
  }
  
  container.innerHTML = products.map(p => {
    // Normalizar URL de imagen
    let imgUrl = p.imagen_principal || 'assets/img/regalo1.jpg';
    if (imgUrl && imgUrl !== 'assets/img/regalo1.jpg') {
      // Si la URL es absoluta con localhost, usar directo
      if (imgUrl.startsWith('http://localhost') || imgUrl.startsWith('https://')) {
        // Ya es una URL completa, usar directo
      } else if (imgUrl.startsWith('/')) {
        // Ruta absoluta desde raíz, convertir a URL completa
        imgUrl = 'http://localhost' + imgUrl;
      } else if (!imgUrl.startsWith('assets/') && !imgUrl.startsWith('http')) {
        // Ruta relativa, convertir a URL completa
        imgUrl = 'http://localhost/Tandem_MG_final/' + imgUrl.replace(/^\//, '');
      }
    }
    
    return `
    <article class="card product-card">
      <img src="${imgUrl}" alt="${p.nombre}" loading="lazy" onerror="this.src='assets/img/regalo1.jpg'">
      <div class="content">
        <h3 class="title">${p.nombre}</h3>
        <p class="desc">${p.descripcion || ''}</p>
      </div>
      <div class="footer">
        <span class="price">Desde $${p.precio}</span>
        <button class="btn btn-primary personalizar" data-id="${p.id}" data-categoria="${p.categoria_id || ''}">Personalizar</button>
      </div>
    </article>
  `;
  }).join("");
}

