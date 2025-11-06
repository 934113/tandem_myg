// Guardia: solo admins
(function guard(){
  function getStoredUser(){
    try { return JSON.parse(localStorage.getItem('tm_user') || 'null'); } catch { return null; }
  }
  const u = (window.TMAuth && window.TMAuth.getUser ? window.TMAuth.getUser() : null) || getStoredUser();
  if (!u || (u.role || 'cliente') !== 'admin') {
    alert('Acceso restringido. Solo administradores.');
    location.href = 'index.html';
    return;
  }
  console.log('Usuario admin verificado:', u);
})();

// Botón cerrar sesión
document.getElementById('admin-logout')?.addEventListener('click', () => {
  if (confirm('¿Deseas cerrar sesión?')) {
    // Limpiar localStorage
    localStorage.removeItem('tm_user');
    // Redirigir a página principal
    location.href = 'index.html';
  }
});

// Tabs
const buttons = document.querySelectorAll('.admin-nav button');
const sections = {
  'tab-dashboard': document.getElementById('tab-dashboard'),
  'tab-clientes': document.getElementById('tab-clientes'),
  'tab-usuarios': document.getElementById('tab-usuarios'),
  'tab-productos': document.getElementById('tab-productos'),
  'tab-subproductos': document.getElementById('tab-subproductos'),
  'tab-pedidos': document.getElementById('tab-pedidos'),
  'tab-tareas': document.getElementById('tab-tareas'),
  'tab-tickets': document.getElementById('tab-tickets'),
  'tab-cotizaciones': document.getElementById('tab-cotizaciones'),
  'tab-reportes': document.getElementById('tab-reportes')
};
buttons.forEach(b=> b.addEventListener('click',()=>{
  buttons.forEach(x=>x.classList.remove('active'));
  b.classList.add('active');
  Object.values(sections).forEach(s=> s.hidden = true);
  const id = b.getAttribute('data-tab');
  sections[id].hidden = false;
  
  // Cargar reportes cuando se abre la pestaña
  if (id === 'tab-reportes') {
    loadAllReports();
  }
}));

// Cargar KPIs
async function loadStats(){
  try{
    const res = await fetch('http://localhost/Tandem_MG_final/estadisticas_admin.php');
    const json = await res.json();
    document.getElementById('kpi-users').textContent = json.total_usuarios ?? '—';
    document.getElementById('kpi-products').textContent = json.total_productos ?? '—';
    document.getElementById('kpi-orders-pending').textContent = json.pedidos_pendientes ?? '—';
    const salesEl = document.getElementById('kpi-sales-month');
    if (salesEl) salesEl.textContent = json.ventas_mes ? `$${parseFloat(json.ventas_mes).toFixed(2)}` : '—';
    const tasksEl = document.getElementById('kpi-tasks-pending');
    if (tasksEl) tasksEl.textContent = json.tareas_pendientes ?? '—';
    const ticketsEl = document.getElementById('kpi-tickets-open');
    if (ticketsEl) ticketsEl.textContent = json.tickets_abiertos ?? '—';
  }catch(e){
    console.warn('No se pudieron cargar estadísticas', e);
  }
}

// Usuarios
let usersCache = [];
async function loadUsers(){
  try{
    const res = await fetch('http://localhost/Tandem_MG_final/usuarios_lista.php');
    const json = await res.json();
    usersCache = Array.isArray(json) ? json : [];
    renderUsers();
  }catch(e){ console.warn('No se pudo cargar usuarios', e); }
}
function renderUsers(){
  const rol = document.getElementById('f-rol').value;
  const act = document.getElementById('f-activo').value;
  const q = document.getElementById('f-q').value.toLowerCase().trim();
  const tbody = document.getElementById('users-tbody');
  const rows = usersCache.filter(u=>{
    if (rol && u.rol !== rol) return false;
    if (act !== '' && String(u.activo) !== act) return false;
    if (q && !(u.nombre.toLowerCase().includes(q) || u.correo.toLowerCase().includes(q))) return false;
    return true;
  }).map(u=>`<tr>
    <td>${u.id}</td>
    <td>${u.nombre}</td>
    <td>${u.correo}</td>
    <td>${u.rol}</td>
    <td>${u.activo ? 'Sí' : 'No'}</td>
    <td>
      <button class="btn btn-outline btn-sm" data-edit-user="${u.id}">Editar</button>
      <button class="btn btn-outline btn-sm" data-del-user="${u.id}">Eliminar</button>
    </td>
  </tr>`).join('');
  tbody.innerHTML = rows || '<tr><td colspan="5">Sin resultados</td></tr>';
}
document.getElementById('f-rol').addEventListener('change', renderUsers);
document.getElementById('f-activo').addEventListener('change', renderUsers);
document.getElementById('f-q').addEventListener('input', renderUsers);

// Productos
async function loadProducts(){
  try{
    const res = await fetch('http://localhost/Tandem_MG_final/productos_lista.php');
    const json = await res.json();
    const tbody = document.getElementById('prods-tbody');
    if (!tbody) {
      console.warn('prods-tbody no encontrado al cargar productos');
      return;
    }
    tbody.innerHTML = (Array.isArray(json)?json:[]).map(p=>`<tr>
      <td>${p.id}</td><td>${p.nombre}</td><td>${p.categoria_nombre || '(Sin categoría)'}</td><td>${p.codigo_sku || ''}</td><td>$${p.precio}</td><td>${p.existencia}</td>
      <td>
        <button class="btn btn-outline btn-sm" data-edit-prod='${JSON.stringify(p).replace(/"/g,'&quot;')}'>Editar</button>
        <button class="btn btn-outline btn-sm" data-del-prod='${p.id}'>Eliminar</button>
      </td>
    </tr>`).join('');
    // Re-inicializar handlers después de renderizar
    initProductTableHandlers();
  }catch(e){ console.warn('No se pudieron cargar productos', e); }
}

// Pedidos
let pedidosCache = [];
async function loadPedidos(){
  try{
    const estado = document.getElementById('f-pedido-estado')?.value || '';
    const url = estado ? `http://localhost/Tandem_MG_final/pedidos_lista.php?estado=${estado}` : 'http://localhost/Tandem_MG_final/pedidos_lista.php';
    const res = await fetch(url);
    const json = await res.json();
    pedidosCache = Array.isArray(json) ? json : [];
    renderPedidos();
  }catch(e){ 
    console.warn('No se pudieron cargar pedidos', e); 
    pedidosCache = [];
    renderPedidos();
  }
}

function renderPedidos(){
  const q = document.getElementById('f-pedido-q')?.value.toLowerCase().trim() || '';
  const tbody = document.getElementById('pedidos-tbody');
  if (!tbody) return;
  
  const rows = pedidosCache.filter(p => {
    if (q && !String(p.id).includes(q) && !(p.usuario_nombre || '').toLowerCase().includes(q) && !(p.usuario_correo || '').toLowerCase().includes(q)) {
      return false;
    }
    return true;
  }).map(p => {
    const fecha = p.creado_en ? new Date(p.creado_en).toLocaleDateString('es-MX', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';
    const estadoClass = {
      'pendiente': 'color:#f59e0b',
      'pagado': 'color:#3b82f6',
      'procesando': 'color:#8b5cf6',
      'enviado': 'color:#10b981',
      'completado': 'color:#059669',
      'cancelado': 'color:#ef4444'
    }[p.estado] || '';
    
    return `<tr>
      <td>#${p.id}</td>
      <td>${p.usuario_nombre || '—'}<br><small style="color:#667">${p.usuario_correo || '—'}</small></td>
      <td><strong>$${parseFloat(p.total || 0).toFixed(2)}</strong></td>
      <td><span style="${estadoClass};font-weight:600;text-transform:capitalize">${p.estado || 'pendiente'}</span></td>
      <td>${p.total_items || 0} items</td>
      <td>${fecha}</td>
      <td>
        <button class="btn btn-outline btn-sm" data-view-pedido="${p.id}">Ver</button>
        <select class="btn btn-outline btn-sm" data-change-estado="${p.id}" style="padding:4px 8px;margin-left:4px" onchange="changePedidoEstado(${p.id}, this.value)">
          <option value="pendiente" ${p.estado === 'pendiente' ? 'selected' : ''}>Pendiente</option>
          <option value="pagado" ${p.estado === 'pagado' ? 'selected' : ''}>Pagado</option>
          <option value="procesando" ${p.estado === 'procesando' ? 'selected' : ''}>Procesando</option>
          <option value="enviado" ${p.estado === 'enviado' ? 'selected' : ''}>Enviado</option>
          <option value="completado" ${p.estado === 'completado' ? 'selected' : ''}>Completado</option>
          <option value="cancelado" ${p.estado === 'cancelado' ? 'selected' : ''}>Cancelado</option>
        </select>
      </td>
    </tr>`;
  }).join('');
  
  tbody.innerHTML = rows || '<tr><td colspan="7">Sin pedidos</td></tr>';
}

async function viewPedido(pedidoId){
  try {
    // Cargar datos del pedido
    const res = await fetch(`http://localhost/Tandem_MG_final/pedidos_lista.php`);
    const pedidos = await res.json();
    const pedido = Array.isArray(pedidos) ? pedidos.find(p => p.id == pedidoId) : null;
    
    if (!pedido) {
      alert('Pedido no encontrado');
      return;
    }
    
    // Cargar items del pedido
    const resItems = await fetch(`http://localhost/Tandem_MG_final/items_pedido.php?pedido_id=${pedidoId}`);
    const items = await resItems.json();
    
    // Mostrar modal
    document.getElementById('modal-pedido-id').textContent = pedidoId;
    const content = document.getElementById('modal-pedido-content');
    
    let html = `
      <div style="margin-bottom:16px">
        <strong>Cliente:</strong> ${pedido.usuario_nombre || '—'}<br>
        <strong>Email:</strong> ${pedido.usuario_correo || '—'}<br>
        <strong>Estado:</strong> <span style="text-transform:capitalize;font-weight:600">${pedido.estado || 'pendiente'}</span><br>
        <strong>Total:</strong> $${parseFloat(pedido.total || 0).toFixed(2)}<br>
        <strong>Fecha:</strong> ${pedido.creado_en ? new Date(pedido.creado_en).toLocaleString('es-MX') : '—'}
      </div>
      <hr>
      <h4 style="margin:16px 0 8px">Items del pedido:</h4>
      <table style="width:100%">
        <thead>
          <tr>
            <th>Producto</th>
            <th>Cantidad</th>
            <th>Precio Unit.</th>
            <th>Subtotal</th>
          </tr>
        </thead>
        <tbody>
    `;
    
    if (Array.isArray(items) && items.length > 0) {
      items.forEach(item => {
        const subtotal = parseFloat(item.precio_unitario || 0) * (item.cantidad || 1);
        html += `
          <tr>
            <td>${item.producto_nombre || 'Producto #' + item.producto_id}</td>
            <td>${item.cantidad || 1}</td>
            <td>$${parseFloat(item.precio_unitario || 0).toFixed(2)}</td>
            <td>$${subtotal.toFixed(2)}</td>
          </tr>
        `;
        
        if (item.personalizacion_datos && Object.keys(item.personalizacion_datos).length > 0) {
          html += `<tr><td colspan="4" style="padding-left:20px;font-size:0.9rem;color:#667">
            <strong>Personalización:</strong><br>
            ${Object.entries(item.personalizacion_datos).map(([k, v]) => {
              if (typeof v === 'object' && v !== null && !Array.isArray(v)) {
                return `${k}: +$${v.precio || 0}`;
              } else if (Array.isArray(v)) {
                return `${k}: ${v.join(', ')}`;
              } else {
                return `${k}: ${v}`;
              }
            }).join('<br>')}
          </td></tr>`;
        }
      });
    } else {
      html += '<tr><td colspan="4">Sin items</td></tr>';
    }
    
    html += `
        </tbody>
      </table>
    `;
    
    content.innerHTML = html;
    openModal('modal-pedido');
    
  } catch(e) {
    console.error('Error al cargar pedido:', e);
    alert('Error al cargar detalles del pedido');
  }
}

async function changePedidoEstado(pedidoId, nuevoEstado){
  if (!confirm(`¿Cambiar estado del pedido #${pedidoId} a "${nuevoEstado}"?`)) {
    // Restaurar el valor anterior
    loadPedidos();
    return;
  }
  
  try {
    const res = await fetch('http://localhost/Tandem_MG_final/pedido_actualizar_estado.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        pedido_id: pedidoId,
        estado: nuevoEstado
      })
    });
    
    const result = await res.json();
    
    if (!res.ok || !result.ok) {
      throw new Error(result.mensaje || 'Error al actualizar estado');
    }
    
    loadPedidos();
    loadStats(); // Actualizar KPIs
  } catch(e) {
    console.error('Error al actualizar estado:', e);
    alert('Error al actualizar estado: ' + e.message);
    loadPedidos(); // Recargar para restaurar
  }
}

// Hacer disponible globalmente
window.changePedidoEstado = changePedidoEstado;

// Event listeners para pedidos
document.getElementById('f-pedido-estado')?.addEventListener('change', loadPedidos);
document.getElementById('f-pedido-q')?.addEventListener('input', renderPedidos);

document.getElementById('pedidos-tbody')?.addEventListener('click', (e) => {
  const viewBtn = e.target.closest('[data-view-pedido]');
  if (viewBtn) {
    const pedidoId = viewBtn.getAttribute('data-view-pedido');
    viewPedido(pedidoId);
  }
});

// Subproductos
let subproductosCache = [];
let categoriasCacheSubprod = [];

async function loadSubproductos(){
  try{
    const categoria = document.getElementById('f-subprod-categoria')?.value || '';
    const tipo = document.getElementById('f-subprod-tipo')?.value || '';
    
    let url = 'http://localhost/Tandem_MG_final/subproductos_list.php?activo=1';
    if (categoria) url += `&categoria_id=${categoria}`;
    if (tipo) url += `&tipo=${tipo}`;
    
    const res = await fetch(url);
    const json = await res.json();
    subproductosCache = Array.isArray(json) ? json : [];
    renderSubproductos();
    return Promise.resolve();
  }catch(e){ 
    console.warn('No se pudieron cargar subproductos', e); 
    subproductosCache = [];
    renderSubproductos();
    return Promise.resolve();
  }
}

function renderSubproductos(){
  const q = document.getElementById('f-subprod-q')?.value.toLowerCase().trim() || '';
  const tbody = document.getElementById('subproductos-tbody');
  if (!tbody) return;
  
  const rows = subproductosCache.filter(sp => {
    if (q && !(sp.nombre || '').toLowerCase().includes(q)) {
      return false;
    }
    return true;
  }).map(sp => `<tr>
    <td>${sp.id}</td>
    <td>${sp.nombre || '—'}</td>
    <td><span style="text-transform:capitalize">${sp.tipo || '—'}</span></td>
    <td>${sp.categoria_nombre || '(Sin categoría)'}</td>
    <td>$${parseFloat(sp.precio || 0).toFixed(2)}</td>
    <td>${sp.personalizable == 1 || sp.personalizable === '1' ? 'Sí' : 'No'}</td>
    <td>${sp.orden || 0}</td>
    <td>${sp.activo == 1 || sp.activo === '1' ? 'Sí' : 'No'}</td>
    <td>
      <button class="btn btn-outline btn-sm" data-edit-subprod='${JSON.stringify(sp).replace(/"/g,'&quot;')}'>Editar</button>
      <button class="btn btn-outline btn-sm" data-del-subprod='${sp.id}'>Eliminar</button>
    </td>
  </tr>`).join('');
  
  tbody.innerHTML = rows || '<tr><td colspan="9">Sin subproductos</td></tr>';
}

async function loadCategoriasForSubprod(){
  if (categoriasCacheSubprod.length > 0) {
    populateCategoriaSelectSubprod();
    return;
  }
  try{
    const res = await fetch('http://localhost/Tandem_MG_final/categorias_list.php');
    const json = await res.json();
    categoriasCacheSubprod = Array.isArray(json) ? json : [];
    populateCategoriaSelectSubprod();
  }catch(e){
    console.warn('No se pudieron cargar categorías', e);
    categoriasCacheSubprod = [];
  }
}

function populateCategoriaSelectSubprod(){
  const sel = document.getElementById('f-subprod-categoria');
  const selModal = document.getElementById('sp-categoria');
  
  [sel, selModal].forEach(s => {
    if (!s) return;
    const currentValue = s.value;
    s.innerHTML = '<option value="">' + (s === sel ? 'Todas las categorías' : '(Sin categoría - Aplica a todas)') + '</option>';
    categoriasCacheSubprod.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = c.nombre;
      s.appendChild(opt);
    });
    if (currentValue) s.value = currentValue;
  });
}

// Botón agregar subproducto
function initSubproductosHandlers() {
  const btnSubprodAdd = document.getElementById('btn-subprod-add');
  if (btnSubprodAdd) {
    console.log('Registrando listener para btn-subprod-add');
    btnSubprodAdd.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      console.log('Click en agregar subproducto');
      try {
        document.getElementById('modal-subprod-title').textContent = 'Agregar subproducto';
        document.getElementById('form-subprod').reset();
        document.getElementById('sp-id').value = '';
        document.getElementById('sp-activo').checked = true;
        await loadCategoriasForSubprod();
        populateCategoriaSelectSubprod();
        openModal('modal-subprod');
        console.log('Modal de subproducto abierto');
      } catch(err) {
        console.error('Error al abrir modal de subproducto:', err);
        alert('Error al abrir el formulario de subproducto');
      }
    });
  } else {
    console.warn('btn-subprod-add no encontrado');
  }

  // Editar/Eliminar subproductos
  const subproductosTbody = document.getElementById('subproductos-tbody');
  if (subproductosTbody) {
    console.log('Registrando listener para subproductos-tbody');
    subproductosTbody.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      const editData = e.target.getAttribute('data-edit-subprod');
      const delId = e.target.getAttribute('data-del-subprod');
      console.log('Click en tabla subproductos, editData:', editData, 'delId:', delId);
      
      if (editData){
        try {
          console.log('Editando subproducto, datos:', editData);
          const sp = JSON.parse(editData);
          document.getElementById('modal-subprod-title').textContent = 'Editar subproducto';
          document.getElementById('sp-id').value = sp.id;
          document.getElementById('sp-nombre').value = sp.nombre || '';
          document.getElementById('sp-desc').value = sp.descripcion || '';
          document.getElementById('sp-tipo').value = sp.tipo || '';
          document.getElementById('sp-precio').value = sp.precio || 0;
          document.getElementById('sp-orden').value = sp.orden || 0;
          document.getElementById('sp-personalizable').checked = sp.personalizable == 1 || sp.personalizable === '1';
          document.getElementById('sp-activo').checked = sp.activo == 1 || sp.activo === '1';
          await loadCategoriasForSubprod();
          populateCategoriaSelectSubprod();
          document.getElementById('sp-categoria').value = sp.categoria_id || '';
          openModal('modal-subprod');
          console.log('Modal de edición de subproducto abierto');
        } catch(err) {
          console.error('Error al parsear datos del subproducto:', err);
          alert('Error al cargar datos del subproducto');
        }
      }
      
      if (delId){
        if (!confirm('¿Eliminar subproducto ' + delId + '?')) return;
        try {
          const res = await fetch('http://localhost/Tandem_MG_final/subproductos_delete.php', {
            method: 'POST',
            body: new URLSearchParams({ id: delId })
          });
          const json = await res.json();
          if (!res.ok || json.ok === false) {
            alert(json.mensaje || 'Error al eliminar');
            return;
          }
          loadSubproductos();
        } catch(e) {
          console.error('Error al eliminar subproducto:', e);
          alert('Error de conexión');
        }
      }
    });
  } else {
    console.warn('subproductos-tbody no encontrado');
  }

  // Guardar subproducto
  const formSubprod = document.getElementById('form-subprod');
  if (formSubprod) {
    console.log('Registrando listener para form-subprod');
    formSubprod.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      try {
        const res = await fetch('http://localhost/Tandem_MG_final/subproductos_save.php', {
          method: 'POST',
          body: fd
        });
        const json = await res.json();
        if (!res.ok || json.ok === false) {
          alert(json.mensaje || 'Error al guardar');
          return;
        }
        closeModal('modal-subprod');
        loadSubproductos();
      } catch(e) {
        console.error('Error al guardar subproducto:', e);
        alert('Error de conexión');
      }
    });
  } else {
    console.warn('form-subprod no encontrado');
  }
}

// Filtros de subproductos
document.getElementById('f-subprod-categoria')?.addEventListener('change', loadSubproductos);
document.getElementById('f-subprod-tipo')?.addEventListener('change', loadSubproductos);
document.getElementById('f-subprod-q')?.addEventListener('input', renderSubproductos);

// Init - Esperar a que el DOM esté completamente cargado
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAll);
} else {
  initAll();
}

function initAll() {
  console.log('Inicializando panel de administración...');
  loadStats();
  loadUsers();
  loadClientes();
  loadProducts().then(() => {
    // Inicializar handlers después de que los productos se carguen
    initProductHandlers();
    initProductTableHandlers();
  });
  loadSubproductos().then(() => {
    // Inicializar handlers después de que los subproductos se carguen
    initSubproductosHandlers();
  });
  loadPedidos();
  loadTareas();
  
  // Cargar categorías para filtro al inicio
  loadCategoriasForSubprod();
}

// Clientes
let clientesCache = [];
async function loadClientes(){
  try{
    const segmento = document.getElementById('f-cliente-segmento')?.value || '';
    const q = document.getElementById('f-cliente-q')?.value || '';
    
    let url = 'http://localhost/Tandem_MG_final/clientes_list.php';
    const params = new URLSearchParams();
    if (segmento) params.append('segmento', segmento);
    if (q) params.append('q', q);
    if (params.toString()) url += '?' + params.toString();
    
    const res = await fetch(url);
    const json = await res.json();
    clientesCache = Array.isArray(json) ? json : [];
    renderClientes();
  }catch(e){ 
    console.warn('No se pudieron cargar clientes', e); 
    clientesCache = [];
    renderClientes();
  }
}

function renderClientes(){
  const tbody = document.getElementById('clientes-tbody');
  if (!tbody) return;
  
  const rows = clientesCache.map(c => {
    const ultimaCompra = c.ultima_compra ? new Date(c.ultima_compra).toLocaleDateString('es-MX') : 'Nunca';
    const segmentoColor = {
      'VIP': 'color:#d4af37;font-weight:600',
      'Regular': 'color:#3b82f6',
      'Nuevo': 'color:#10b981',
      'Inactivo': 'color:#94a3b8'
    }[c.segmento] || '';
    
    return `<tr>
      <td>${c.id}</td>
      <td><strong>${c.nombre || '—'}</strong><br><small style="color:#667">${c.correo || '—'}</small></td>
      <td>${c.telefono || '—'}</td>
      <td><span style="${segmentoColor}">${c.segmento || 'Nuevo'}</span></td>
      <td><strong>$${parseFloat(c.valor_total_compras || 0).toFixed(2)}</strong></td>
      <td>${c.total_pedidos || 0}</td>
      <td>${ultimaCompra}</td>
      <td>
        <button class="btn btn-outline btn-sm" data-view-cliente="${c.id}">Ver perfil</button>
      </td>
    </tr>`;
  }).join('');
  
  tbody.innerHTML = rows || '<tr><td colspan="8">Sin clientes</td></tr>';
}

async function viewCliente(usuarioId){
  try {
    const res = await fetch(`http://localhost/Tandem_MG_final/cliente_profile.php?usuario_id=${usuarioId}`);
    const json = await res.json();
    
    if (!json.ok || !json.cliente) {
      alert('Cliente no encontrado');
      return;
    }
    
    const cliente = json.cliente;
    const pedidos = json.pedidos || [];
    const interacciones = json.interacciones || [];
    
    document.getElementById('modal-cliente-id').textContent = usuarioId;
    const content = document.getElementById('modal-cliente-content');
    
    // Estado de edición
    let isEditing = false;
    
    function renderEdit() {
      let html = `
        <div style="margin-bottom:16px">
          <button id="btn-cancel-edit-cliente" class="btn btn-outline" style="float:right">Cancelar</button>
          <div style="clear:both"></div>
        </div>
        <form id="form-edit-cliente" style="margin-bottom:24px">
          <input type="hidden" id="edit-cliente-usuario-id" value="${usuarioId}" />
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px">
            <div>
              <strong>Información de Contacto</strong><br>
              Nombre: ${cliente.nombre || '—'}<br>
              Email: ${cliente.correo || '—'}<br>
              <label style="display:block;margin-top:8px">
                Teléfono:
                <input type="tel" id="edit-cliente-telefono" value="${cliente.telefono || ''}" style="width:100%;margin-top:4px" />
              </label>
              <label style="display:block;margin-top:8px">
                Dirección:
                <textarea id="edit-cliente-direccion" style="width:100%;margin-top:4px;min-height:60px">${cliente.direccion || ''}</textarea>
              </label>
              <button type="submit" class="btn btn-primary" style="margin-top:12px">Guardar cambios</button>
            </div>
            <div>
              <strong>Estadísticas</strong><br>
              Segmento: <span style="font-weight:600">${cliente.segmento || 'Nuevo'}</span><br>
              Total Compras: <strong>$${parseFloat(cliente.valor_total_compras || 0).toFixed(2)}</strong><br>
              Total Pedidos: ${cliente.total_pedidos || 0}<br>
              Última Compra: ${cliente.ultima_compra ? new Date(cliente.ultima_compra).toLocaleString('es-MX') : 'Nunca'}
            </div>
          </div>
        </form>
        ${cliente.notas ? `<div style="margin-bottom:16px"><strong>Notas:</strong><br>${cliente.notas}</div>` : ''}
        <hr>
        <h4 style="margin:16px 0 8px">Pedidos (${pedidos.length})</h4>
        <table style="width:100%;margin-bottom:16px">
          <thead><tr><th>ID</th><th>Total</th><th>Estado</th><th>Fecha</th></tr></thead>
          <tbody>
            ${pedidos.map(p => `
              <tr>
                <td>#${p.id}</td>
                <td>$${parseFloat(p.total || 0).toFixed(2)}</td>
                <td>${p.estado || 'pendiente'}</td>
                <td>${new Date(p.creado_en).toLocaleDateString('es-MX')}</td>
              </tr>
            `).join('') || '<tr><td colspan="4">Sin pedidos</td></tr>'}
          </tbody>
        </table>
        ${interacciones.length > 0 ? `
          <h4 style="margin:16px 0 8px">Interacciones (${interacciones.length})</h4>
          <div style="max-height:300px;overflow-y:auto">
            ${interacciones.map(i => `
              <div style="border-left:3px solid #D05386;padding-left:12px;margin-bottom:12px">
                <strong>${i.tipo || 'interacción'}</strong> - ${i.titulo || '—'}<br>
                <small>${i.descripcion || ''}</small><br>
                <small style="color:#667">${new Date(i.creado_en).toLocaleString('es-MX')}</small>
              </div>
            `).join('')}
          </div>
        ` : ''}
      `;
      return html;
    }
    
    function renderViewComplete() {
      let html = `
        <div style="margin-bottom:16px">
          <button id="btn-edit-cliente" class="btn btn-primary" style="float:right">Editar información</button>
          <div style="clear:both"></div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px;margin-bottom:24px">
          <div>
            <strong>Información de Contacto</strong><br>
            Nombre: ${cliente.nombre || '—'}<br>
            Email: ${cliente.correo || '—'}<br>
            Teléfono: ${cliente.telefono || '—'}<br>
            Dirección: ${cliente.direccion || '—'}
          </div>
          <div>
            <strong>Estadísticas</strong><br>
            Segmento: <span style="font-weight:600">${cliente.segmento || 'Nuevo'}</span><br>
            Total Compras: <strong>$${parseFloat(cliente.valor_total_compras || 0).toFixed(2)}</strong><br>
            Total Pedidos: ${cliente.total_pedidos || 0}<br>
            Última Compra: ${cliente.ultima_compra ? new Date(cliente.ultima_compra).toLocaleString('es-MX') : 'Nunca'}
          </div>
        </div>
        ${cliente.notas ? `<div style="margin-bottom:16px"><strong>Notas:</strong><br>${cliente.notas}</div>` : ''}
        <hr>
        <h4 style="margin:16px 0 8px">Pedidos (${pedidos.length})</h4>
        <table style="width:100%;margin-bottom:16px">
          <thead><tr><th>ID</th><th>Total</th><th>Estado</th><th>Fecha</th></tr></thead>
          <tbody>
            ${pedidos.map(p => `
              <tr>
                <td>#${p.id}</td>
                <td>$${parseFloat(p.total || 0).toFixed(2)}</td>
                <td>${p.estado || 'pendiente'}</td>
                <td>${new Date(p.creado_en).toLocaleDateString('es-MX')}</td>
              </tr>
            `).join('') || '<tr><td colspan="4">Sin pedidos</td></tr>'}
          </tbody>
        </table>
        ${interacciones.length > 0 ? `
          <h4 style="margin:16px 0 8px">Interacciones (${interacciones.length})</h4>
          <div style="max-height:300px;overflow-y:auto">
            ${interacciones.map(i => `
              <div style="border-left:3px solid #D05386;padding-left:12px;margin-bottom:12px">
                <strong>${i.tipo || 'interacción'}</strong> - ${i.titulo || '—'}<br>
                <small>${i.descripcion || ''}</small><br>
                <small style="color:#667">${new Date(i.creado_en).toLocaleString('es-MX')}</small>
              </div>
            `).join('')}
          </div>
        ` : ''}
      `;
      return html;
    }
    
    function updateContent() {
      if (isEditing) {
        content.innerHTML = renderEdit();
        // Event listeners para el formulario de edición
        document.getElementById('form-edit-cliente')?.addEventListener('submit', async (e) => {
          e.preventDefault();
          const telefono = document.getElementById('edit-cliente-telefono').value.trim();
          const direccion = document.getElementById('edit-cliente-direccion').value.trim();
          const usuarioId = document.getElementById('edit-cliente-usuario-id').value;
          
          try {
            const fd = new FormData();
            fd.append('usuario_id', usuarioId);
            fd.append('telefono', telefono);
            fd.append('direccion', direccion);
            
            const res = await fetch('http://localhost/Tandem_MG_final/actualizar_cliente_perfil.php', {
              method: 'POST',
              body: fd
            });
            const json = await res.json();
            
            if (!res.ok || !json.ok) {
              alert(json.mensaje || 'Error al actualizar perfil');
              return;
            }
            
            alert('Perfil actualizado correctamente');
            // Actualizar datos locales
            cliente.telefono = telefono;
            cliente.direccion = direccion;
            isEditing = false;
            updateContent();
          } catch(err) {
            console.error('Error al actualizar:', err);
            alert('Error de conexión al actualizar perfil');
          }
        });
        
        document.getElementById('btn-cancel-edit-cliente')?.addEventListener('click', () => {
          isEditing = false;
          updateContent();
        });
      } else {
        content.innerHTML = renderViewComplete();
        document.getElementById('btn-edit-cliente')?.addEventListener('click', () => {
          isEditing = true;
          updateContent();
        });
      }
    }
    
    updateContent();
    openModal('modal-cliente');
  } catch(e) {
    console.error('Error al cargar cliente:', e);
    alert('Error al cargar perfil del cliente');
  }
}

// Event listeners para clientes
document.getElementById('f-cliente-segmento')?.addEventListener('change', loadClientes);
document.getElementById('f-cliente-q')?.addEventListener('input', loadClientes);

document.getElementById('clientes-tbody')?.addEventListener('click', (e) => {
  const viewBtn = e.target.closest('[data-view-cliente]');
  if (viewBtn) {
    const usuarioId = viewBtn.getAttribute('data-view-cliente');
    viewCliente(usuarioId);
  }
});

// Tareas
let tareasCache = [];
async function loadTareas(){
  try{
    const estado = document.getElementById('f-tarea-estado')?.value || '';
    const prioridad = document.getElementById('f-tarea-prioridad')?.value || '';
    
    let url = 'http://localhost/Tandem_MG_final/tareas_list.php';
    const params = new URLSearchParams();
    if (estado) params.append('estado', estado);
    if (prioridad) params.append('prioridad', prioridad);
    if (params.toString()) url += '?' + params.toString();
    
    const res = await fetch(url);
    const json = await res.json();
    tareasCache = Array.isArray(json) ? json : [];
    renderTareas();
  }catch(e){ 
    console.warn('No se pudieron cargar tareas', e); 
    tareasCache = [];
    renderTareas();
  }
}

function renderTareas(){
  const tbody = document.getElementById('tareas-tbody');
  if (!tbody) return;
  
  const rows = tareasCache.map(t => {
    const prioridadColor = {
      'urgente': 'color:#ef4444;font-weight:600',
      'alta': 'color:#f59e0b',
      'media': 'color:#3b82f6',
      'baja': 'color:#94a3b8'
    }[t.prioridad] || '';
    
    const fechaLimite = t.fecha_limite ? new Date(t.fecha_limite).toLocaleDateString('es-MX') : '—';
    const cliente = t.cliente_nombre ? `${t.cliente_nombre} (${t.cliente_correo})` : '—';
    const pedido = t.pedido_numero ? `#${t.pedido_numero}` : '—';
    
    return `<tr>
      <td>${t.id}</td>
      <td><strong>${t.titulo || '—'}</strong></td>
      <td>${cliente}<br><small>Pedido: ${pedido}</small></td>
      <td><span style="${prioridadColor}">${t.prioridad || 'media'}</span></td>
      <td>${t.estado || 'pendiente'}</td>
      <td>—</td>
      <td>${fechaLimite}</td>
      <td>
        <button class="btn btn-outline btn-sm" data-edit-tarea='${JSON.stringify(t).replace(/"/g,'&quot;')}'>Editar</button>
        <button class="btn btn-outline btn-sm" data-del-tarea="${t.id}">Eliminar</button>
      </td>
    </tr>`;
  }).join('');
  
  tbody.innerHTML = rows || '<tr><td colspan="8">Sin tareas</td></tr>';
}

// Botón agregar tarea
document.getElementById('btn-tarea-add')?.addEventListener('click', async () => {
  document.getElementById('modal-tarea-title').textContent = 'Nueva tarea';
  document.getElementById('form-tarea').reset();
  document.getElementById('t-id').value = '';
  document.getElementById('t-estado').value = 'pendiente';
  document.getElementById('t-prioridad').value = 'media';
  
  // Cargar lista de clientes
  try {
    const res = await fetch('http://localhost/Tandem_MG_final/usuarios_lista.php?rol=cliente');
    const users = await res.json();
    const select = document.getElementById('t-cliente');
    if (select) {
      select.innerHTML = '<option value="">(Sin cliente específico)</option>';
      (Array.isArray(users) ? users : []).forEach(u => {
        const opt = document.createElement('option');
        opt.value = u.id;
        opt.textContent = `${u.nombre} (${u.correo})`;
        select.appendChild(opt);
      });
    }
  } catch(e) {
    console.warn('No se pudieron cargar clientes para tarea', e);
  }
  
  openModal('modal-tarea');
});

// Editar/Eliminar tareas
document.getElementById('tareas-tbody')?.addEventListener('click', async (e) => {
  const editData = e.target.getAttribute('data-edit-tarea');
  const delId = e.target.getAttribute('data-del-tarea');
  
  if (editData){
    try {
      const t = JSON.parse(editData);
      document.getElementById('modal-tarea-title').textContent = 'Editar tarea';
      document.getElementById('t-id').value = t.id;
      document.getElementById('t-titulo').value = t.titulo || '';
      document.getElementById('t-desc').value = t.descripcion || '';
      document.getElementById('t-prioridad').value = t.prioridad || 'media';
      document.getElementById('t-estado').value = t.estado || 'pendiente';
      if (t.fecha_limite) {
        const fecha = new Date(t.fecha_limite);
        document.getElementById('t-fecha-limite').value = fecha.toISOString().slice(0, 16);
      }
      
      // Cargar lista de clientes
      try {
        const res = await fetch('http://localhost/Tandem_MG_final/usuarios_lista.php?rol=cliente');
        const users = await res.json();
        const select = document.getElementById('t-cliente');
        if (select) {
          select.innerHTML = '<option value="">(Sin cliente específico)</option>';
          (Array.isArray(users) ? users : []).forEach(u => {
            const opt = document.createElement('option');
            opt.value = u.id;
            opt.textContent = `${u.nombre} (${u.correo})`;
            if (t.usuario_id == u.id) opt.selected = true;
            select.appendChild(opt);
          });
        }
      } catch(e) {
        console.warn('No se pudieron cargar clientes', e);
      }
      
      openModal('modal-tarea');
    } catch(err) {
      console.error('Error al parsear datos de tarea:', err);
      alert('Error al cargar datos de la tarea');
    }
  }
  
  if (delId){
    if (!confirm('¿Eliminar tarea ' + delId + '?')) return;
    try {
      const res = await fetch('http://localhost/Tandem_MG_final/tareas_delete.php', {
        method: 'POST',
        body: new URLSearchParams({ id: delId })
      });
      const json = await res.json();
      if (!res.ok || json.ok === false) {
        alert(json.mensaje || 'Error al eliminar');
        return;
      }
      loadTareas();
      loadStats();
    } catch(e) {
      console.error('Error al eliminar tarea:', e);
      alert('Error de conexión');
    }
  }
});

// Guardar tarea
document.getElementById('form-tarea')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(e.currentTarget);
  try {
    const res = await fetch('http://localhost/Tandem_MG_final/tareas_save.php', {
      method: 'POST',
      body: fd
    });
    const json = await res.json();
    if (!res.ok || json.ok === false) {
      alert(json.mensaje || 'Error al guardar');
      return;
    }
    closeModal('modal-tarea');
    loadTareas();
    loadStats();
  } catch(e) {
    console.error('Error al guardar tarea:', e);
    alert('Error de conexión');
  }
});

// Filtros de tareas
document.getElementById('f-tarea-estado')?.addEventListener('change', loadTareas);
document.getElementById('f-tarea-prioridad')?.addEventListener('change', loadTareas);

// Helpers modal
function openModal(id){ const m=document.getElementById(id); if(m){ m.hidden=false; document.body.style.overflow='hidden'; }}
function closeModal(id){ const m=document.getElementById(id); if(m){ m.hidden=true; document.body.style.overflow=''; }}
document.addEventListener('click', (e)=>{
  const closeId = e.target.getAttribute('data-close');
  if (closeId) closeModal(closeId);
  if (e.target.classList.contains('modal-backdrop')) e.target.parentElement.hidden=true;
});

// User add/edit/delete
document.getElementById('btn-user-add').addEventListener('click', ()=>{
  document.getElementById('modal-user-title').textContent='Agregar usuario';
  document.getElementById('form-user').reset();
  document.getElementById('u-id').value='';
  openModal('modal-user');
});

document.getElementById('users-tbody').addEventListener('click', (e)=>{
  const editId = e.target.getAttribute('data-edit-user');
  const delId = e.target.getAttribute('data-del-user');
  if (editId){
    const u = usersCache.find(x=>String(x.id)===String(editId));
    if (!u) return;
    document.getElementById('modal-user-title').textContent='Editar usuario';
    document.getElementById('u-id').value=u.id;
    document.getElementById('u-nombre').value=u.nombre;
    document.getElementById('u-correo').value=u.correo;
    document.getElementById('u-rol').value=u.rol;
    document.getElementById('u-activo').value=String(u.activo ? 1 : 0);
    document.getElementById('u-pass').value='';
    openModal('modal-user');
  }
  if (delId){
    if (!confirm('¿Eliminar usuario ' + delId + '?')) return;
    fetch('http://localhost/Tandem_MG_final/usuarios_eliminar.php', { method:'POST', body: new URLSearchParams({ id: delId })})
      .then(r=>r.json()).then(()=> loadUsers());
  }
});

document.getElementById('form-user').addEventListener('submit', async (e)=>{
  e.preventDefault();
  const fd = new FormData(e.currentTarget);
  const res = await fetch('http://localhost/Tandem_MG_final/usuarios_guardar.php', { method:'POST', body: fd });
  const json = await res.json();
  if (!res.ok || json.ok===false){ alert(json.mensaje||'Error al guardar'); return; }
  closeModal('modal-user');
  loadUsers();
});

// Categorías cache
let categoriasCache = [];
let categoriasLoaded = false;
async function loadCategories(){
  if (categoriasLoaded && categoriasCache.length > 0) {
    populateCategorySelect();
    return;
  }
  try{
    const res = await fetch('http://localhost/Tandem_MG_final/categorias_list.php');
    const json = await res.json();
    categoriasCache = Array.isArray(json) ? json : [];
    categoriasLoaded = true;
    populateCategorySelect();
  }catch(e){ 
    console.warn('No se pudieron cargar categorías', e);
    categoriasCache = [];
  }
}
function populateCategorySelect(){
  const sel = document.getElementById('p-categoria');
  if (!sel) return;
  sel.innerHTML = '<option value="">(Sin categoría)</option>';
  categoriasCache.forEach(c=>{
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = c.nombre;
    sel.appendChild(opt);
  });
}
loadCategories();

// Imágenes de producto
async function loadProductImages(productId){
  const grid = document.getElementById('p-images-grid');
  if (!grid) return;
  grid.innerHTML = '<div class="muted">Cargando...</div>';
  try{
    const res = await fetch('http://localhost/Tandem_MG_final/imagenes_lista.php?producto_id='+productId);
    const images = await res.json();
    if (!Array.isArray(images) || images.length === 0) {
      grid.innerHTML = '<div class="muted">Sin imágenes. Sube imágenes después de guardar el producto.</div>';
      return;
    }
    grid.innerHTML = images.map(img=>{
      // Normalizar URL: si empieza con /, usar ruta relativa, si es http, usar directo
      let imgUrl = img.url;
      if (imgUrl.startsWith('/')) {
        imgUrl = 'http://localhost' + imgUrl;
      } else if (!imgUrl.startsWith('http')) {
        imgUrl = 'http://localhost/Tandem_MG_final/' + imgUrl.replace(/^\//, '');
      }
      return `
      <div style="border:1px solid #eee;border-radius:10px;padding:6px;text-align:center">
        <img src="${imgUrl}" alt="${img.texto_alternativo || ''}" style="width:100%;height:90px;object-fit:cover;border-radius:6px" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'100\' height=\'100\'%3E%3Crect fill=\'%23ddd\' width=\'100\' height=\'100\'/%3E%3Ctext x=\'50\' y=\'50\' text-anchor=\'middle\' dy=\'.3em\' fill=\'%23999\' font-size=\'12\'%3EError%3C/text%3E%3C/svg%3E';"/>
        <div style="display:flex;gap:6px;justify-content:center;margin-top:6px;flex-direction:column">
          <button class="btn btn-outline btn-sm" data-img-primary="${img.id}">${img.es_principal? '✓ Principal' : 'Hacer principal'}</button>
          <button class="btn btn-outline btn-sm" data-img-del="${img.id}">Eliminar</button>
        </div>
      </div>
    `;
    }).join('');
  }catch(e){ 
    console.error('Error al cargar imágenes:', e);
    grid.innerHTML = '<div class="muted">Error al cargar imágenes</div>'; 
  }
}

// Product add/edit/delete
function initProductHandlers() {
  const btnProdAdd = document.getElementById('btn-prod-add');
  if (btnProdAdd) {
    console.log('Registrando listener para btn-prod-add');
    btnProdAdd.addEventListener('click', async (e)=>{
      e.preventDefault();
      e.stopPropagation();
      console.log('Click en agregar producto');
      try {
        document.getElementById('modal-prod-title').textContent='Agregar producto';
        document.getElementById('form-prod').reset();
        document.getElementById('p-id').value='';
        const grid = document.getElementById('p-images-grid');
        if (grid) grid.innerHTML = '';
        await loadCategories(); // Asegurar que las categorías estén cargadas
        populateCategorySelect();
        openModal('modal-prod');
        console.log('Modal abierto');
      } catch(err) {
        console.error('Error al abrir modal de producto:', err);
        alert('Error al abrir el formulario de producto');
      }
    });
  } else {
    console.warn('btn-prod-add no encontrado');
  }
}

function initProductTableHandlers() {
  const prodsTbody = document.getElementById('prods-tbody');
  if (prodsTbody) {
    console.log('Registrando listener para prods-tbody');
    prodsTbody.addEventListener('click', async (e)=>{
      e.preventDefault();
      e.stopPropagation();
      const editData = e.target.getAttribute('data-edit-prod');
      const delId = e.target.getAttribute('data-del-prod');
      console.log('Click en tabla productos, editData:', editData, 'delId:', delId);
      
      if (editData){
        try {
          console.log('Editando producto, datos:', editData);
          const p = JSON.parse(editData);
          document.getElementById('modal-prod-title').textContent='Editar producto';
          document.getElementById('p-id').value=p.id;
          document.getElementById('p-nombre').value=p.nombre||'';
          document.getElementById('p-desc').value=p.descripcion||'';
          document.getElementById('p-precio').value=p.precio||0;
          document.getElementById('p-sku').value=p.codigo_sku||'';
          document.getElementById('p-existencia').value=p.existencia||0;
          await loadCategories(); // Asegurar que las categorías estén cargadas
          populateCategorySelect();
          document.getElementById('p-categoria').value = p.categoria_id || '';
          openModal('modal-prod');
          loadProductImages(p.id);
          console.log('Modal de edición abierto');
        } catch(err) {
          console.error('Error al parsear datos del producto:', err);
          alert('Error al cargar datos del producto');
        }
      }
      if (delId){
        if (!confirm('¿Eliminar producto ' + delId + '?')) return;
        try {
          const res = await fetch('http://localhost/Tandem_MG_final/productos_eliminar.php', { 
            method:'POST', 
            body: new URLSearchParams({ id: delId })
          });
          const json = await res.json();
          if (!res.ok || json.ok === false) {
            alert(json.mensaje || 'Error al eliminar producto');
            return;
          }
          loadProducts();
        } catch(err) {
          console.error('Error al eliminar producto:', err);
          alert('Error de conexión al eliminar producto');
        }
      }
    });
  } else {
    console.warn('prods-tbody no encontrado');
  }
}

const formProd = document.getElementById('form-prod');
if (formProd) {
  formProd.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch('http://localhost/Tandem_MG_final/productos_guardar.php', { method:'POST', body: fd });
      const json = await res.json();
      if (!res.ok || json.ok===false){ 
        alert(json.mensaje||'Error al guardar'); 
        return; 
      }
      const prodId = json.id || document.getElementById('p-id').value;
      if (prodId) loadProductImages(prodId);
      closeModal('modal-prod');
      loadProducts();
    } catch(err) {
      console.error('Error al guardar producto:', err);
      alert('Error de conexión al guardar producto');
    }
  });
}

// Subir imágenes
const pImages = document.getElementById('p-images');
if (pImages) {
  pImages.addEventListener('change', async (e)=>{
    const files = Array.from(e.target.files||[]);
    const prodId = document.getElementById('p-id').value;
    if (!prodId){ alert('Guarda el producto primero.'); return; }
    if (!files.length) return;
    
    const fd = new FormData();
    fd.append('producto_id', prodId);
    // Agregar cada archivo con el mismo nombre para que PHP lo reciba como array
    files.forEach((f)=> fd.append('imagenes[]', f));
    
    try {
      const res = await fetch('http://localhost/Tandem_MG_final/productos_subir_imagen.php', { method:'POST', body: fd });
      const json = await res.json();
      if (!res.ok || json.ok===false){ 
        alert(json.mensaje||'Error al subir: ' + (json.errores ? json.errores.join(', ') : '')); 
        return; 
      }
      loadProductImages(prodId);
      e.target.value = '';
    } catch(err) {
      console.error('Error al subir imagen:', err);
      alert('Error de conexión al subir imagen');
    }
  });
}

// Gestión de imágenes
const pImagesGrid = document.getElementById('p-images-grid');
if (pImagesGrid) {
  pImagesGrid.addEventListener('click', async (e)=>{
    const imgDel = e.target.getAttribute('data-img-del');
    const imgPri = e.target.getAttribute('data-img-primary');
    const prodId = document.getElementById('p-id').value;
    if (imgDel){
      if (!confirm('¿Eliminar imagen?')) return;
      try {
        await fetch('http://localhost/Tandem_MG_final/imagen_eliminar.php', { method:'POST', body: new URLSearchParams({ id: imgDel })});
        loadProductImages(prodId);
      } catch(err) {
        console.error('Error al eliminar imagen:', err);
        alert('Error al eliminar imagen');
      }
    }
    if (imgPri){
      try {
        await fetch('http://localhost/Tandem_MG_final/imagen_establecer_principal.php', { method:'POST', body: new URLSearchParams({ id: imgPri })});
        loadProductImages(prodId);
      } catch(err) {
        console.error('Error al establecer imagen principal:', err);
        alert('Error al establecer imagen principal');
      }
    }
  });
}

// ========== REPORTES ==========
let currentReportPeriod = 'month';

// Cargar todos los reportes
async function loadAllReports() {
  const period = document.getElementById('report-period')?.value || 'month';
  currentReportPeriod = period;
  
  await Promise.all([
    loadSalesReport(period),
    loadTopProductsReport(period),
    loadTopCustomersReport(period),
    loadConversionReport(period)
  ]);
}

// Reporte de ventas por período
async function loadSalesReport(period) {
  const container = document.getElementById('report-sales');
  if (!container) return;
  
  container.innerHTML = '<div style="color:#94a3b8">Cargando...</div>';
  
  try {
    const res = await fetch(`http://localhost/Tandem_MG_final/reports.php?type=sales&period=${period}`);
    const json = await res.json();
    
    if (!json.ok || !json.data) {
      container.innerHTML = '<div style="color:#b00">Error al cargar reporte</div>';
      return;
    }
    
    const { data, totales } = json;
    
    if (data.length === 0) {
      container.innerHTML = '<div style="color:#94a3b8">No hay datos para este período</div>';
      return;
    }
    
    let html = `
      <div style="margin-bottom:16px">
        <div style="font-size:24px;font-weight:700;color:#D05386">$${parseFloat(totales.total_ventas).toFixed(2)}</div>
        <div style="color:#667;font-size:14px">Total de ventas</div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:16px">
        <div>
          <div style="font-weight:600">${totales.total_pedidos}</div>
          <div style="color:#667;font-size:12px">Pedidos</div>
        </div>
        <div>
          <div style="font-weight:600">$${parseFloat(totales.promedio_venta).toFixed(2)}</div>
          <div style="color:#667;font-size:12px">Promedio</div>
        </div>
        <div>
          <div style="font-weight:600">${data.length}</div>
          <div style="color:#667;font-size:12px">Días con ventas</div>
        </div>
      </div>
      <div style="max-height:200px;overflow-y:auto;border-top:1px solid #eee;padding-top:12px">
        <div style="font-size:12px;color:#667;margin-bottom:8px">Últimos días:</div>
    `;
    
    data.slice(0, 10).forEach(item => {
      const fecha = new Date(item.fecha).toLocaleDateString('es-MX', { day: '2-digit', month: 'short' });
      html += `
        <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #f0f0f0">
          <span style="font-size:13px">${fecha}</span>
          <span style="font-weight:600">$${parseFloat(item.total_ventas).toFixed(2)}</span>
        </div>
      `;
    });
    
    html += '</div>';
    container.innerHTML = html;
  } catch (e) {
    console.error('Error al cargar reporte de ventas:', e);
    container.innerHTML = '<div style="color:#b00">Error de conexión</div>';
  }
}

// Top productos más vendidos
async function loadTopProductsReport(period) {
  const container = document.getElementById('report-top-products');
  if (!container) return;
  
  container.innerHTML = '<div style="color:#94a3b8">Cargando...</div>';
  
  try {
    const res = await fetch(`http://localhost/Tandem_MG_final/reports.php?type=top-products&period=${period}`);
    const json = await res.json();
    
    if (!json.ok || !json.data) {
      container.innerHTML = '<div style="color:#b00">Error al cargar reporte</div>';
      return;
    }
    
    const products = json.data;
    
    if (products.length === 0) {
      container.innerHTML = '<div style="color:#94a3b8">No hay productos vendidos en este período</div>';
      return;
    }
    
    let html = '<div style="max-height:300px;overflow-y:auto">';
    
    products.forEach((prod, index) => {
      html += `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid #f0f0f0">
          <div style="flex:1">
            <div style="display:flex;align-items:center;gap:8px">
              <span style="font-weight:700;color:#D05386;width:20px">#${index + 1}</span>
              <div>
                <div style="font-weight:600;font-size:14px">${prod.nombre}</div>
                <div style="color:#667;font-size:12px">${prod.cantidad_total} unidades • $${parseFloat(prod.ingresos_totales).toFixed(2)}</div>
              </div>
            </div>
          </div>
        </div>
      `;
    });
    
    html += '</div>';
    container.innerHTML = html;
  } catch (e) {
    console.error('Error al cargar top productos:', e);
    container.innerHTML = '<div style="color:#b00">Error de conexión</div>';
  }
}

// Clientes más valiosos
async function loadTopCustomersReport(period) {
  const container = document.getElementById('report-top-customers');
  if (!container) return;
  
  container.innerHTML = '<div style="color:#94a3b8">Cargando...</div>';
  
  try {
    const res = await fetch(`http://localhost/Tandem_MG_final/reports.php?type=top-customers&period=${period}`);
    const json = await res.json();
    
    if (!json.ok || !json.data) {
      container.innerHTML = '<div style="color:#b00">Error al cargar reporte</div>';
      return;
    }
    
    const customers = json.data;
    
    if (customers.length === 0) {
      container.innerHTML = '<div style="color:#94a3b8">No hay clientes con compras en este período</div>';
      return;
    }
    
    let html = '<div style="max-height:300px;overflow-y:auto">';
    
    customers.forEach((cust, index) => {
      const ultimaCompra = cust.ultima_compra ? new Date(cust.ultima_compra).toLocaleDateString('es-MX') : 'Nunca';
      html += `
        <div style="padding:10px 0;border-bottom:1px solid #f0f0f0">
          <div style="display:flex;justify-content:space-between;align-items:start;margin-bottom:4px">
            <div style="flex:1">
              <div style="display:flex;align-items:center;gap:8px">
                <span style="font-weight:700;color:#D05386;width:20px">#${index + 1}</span>
                <div>
                  <div style="font-weight:600;font-size:14px">${cust.nombre}</div>
                  <div style="color:#667;font-size:12px">${cust.correo}</div>
                </div>
              </div>
            </div>
            <div style="text-align:right">
              <div style="font-weight:700;color:#10b981">$${parseFloat(cust.total_gastado).toFixed(2)}</div>
            </div>
          </div>
          <div style="display:flex;gap:16px;font-size:12px;color:#667;margin-left:28px">
            <span>${cust.total_pedidos} pedidos</span>
            <span>Última: ${ultimaCompra}</span>
          </div>
        </div>
      `;
    });
    
    html += '</div>';
    container.innerHTML = html;
  } catch (e) {
    console.error('Error al cargar top clientes:', e);
    container.innerHTML = '<div style="color:#b00">Error de conexión</div>';
  }
}

// Métricas de conversión
async function loadConversionReport(period) {
  const container = document.getElementById('report-conversion');
  if (!container) return;
  
  container.innerHTML = '<div style="color:#94a3b8">Cargando...</div>';
  
  try {
    const res = await fetch(`http://localhost/Tandem_MG_final/reports.php?type=conversion&period=${period}`);
    const json = await res.json();
    
    if (!json.ok || !json.data) {
      container.innerHTML = '<div style="color:#b00">Error al cargar reporte</div>';
      return;
    }
    
    const data = json.data;
    
    let html = `
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin-bottom:16px">
        <div style="text-align:center;padding:12px;background:#f0f9ff;border-radius:8px">
          <div style="font-size:24px;font-weight:700;color:#3b82f6">${data.tasa_conversion}%</div>
          <div style="color:#667;font-size:12px">Tasa de conversión</div>
        </div>
        <div style="text-align:center;padding:12px;background:#fef2f2;border-radius:8px">
          <div style="font-size:24px;font-weight:700;color:#ef4444">${data.tasa_cancelacion}%</div>
          <div style="color:#667;font-size:12px">Tasa de cancelación</div>
        </div>
      </div>
      <div style="border-top:1px solid #eee;padding-top:12px">
        <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #f0f0f0">
          <span style="color:#667">Total pedidos:</span>
          <span style="font-weight:600">${data.total_pedidos}</span>
        </div>
        <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #f0f0f0">
          <span style="color:#667">Completados:</span>
          <span style="font-weight:600;color:#10b981">${data.pedidos_completados}</span>
        </div>
        <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #f0f0f0">
          <span style="color:#667">Pendientes:</span>
          <span style="font-weight:600;color:#f59e0b">${data.pedidos_pendientes}</span>
        </div>
        <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #f0f0f0">
          <span style="color:#667">Cancelados:</span>
          <span style="font-weight:600;color:#ef4444">${data.pedidos_cancelados}</span>
        </div>
        <div style="display:flex;justify-content:space-between;padding:6px 0">
          <span style="color:#667">Usuarios nuevos:</span>
          <span style="font-weight:600">${data.usuarios_nuevos}</span>
        </div>
      </div>
    `;
    
    container.innerHTML = html;
  } catch (e) {
    console.error('Error al cargar métricas de conversión:', e);
    container.innerHTML = '<div style="color:#b00">Error de conexión</div>';
  }
}

// Event listener para cambiar período de reportes
document.getElementById('report-period')?.addEventListener('change', (e) => {
  loadAllReports();
});

// Cargar reportes al inicio si la pestaña está activa
if (document.getElementById('tab-reportes') && !document.getElementById('tab-reportes').hidden) {
  loadAllReports();
}
