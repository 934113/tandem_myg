const nav=document.getElementById('nav');const toggle=document.getElementById('nav-toggle');if(toggle)toggle.addEventListener('click',()=>nav.classList.toggle('open'));

(function () {
  // Helpers
  function getStoredUser() {
    const raw = localStorage.getItem('tm_user');
    try { return raw ? JSON.parse(raw) : null; } catch { return null; }
  }
  function setStoredUser(u) { localStorage.setItem('tm_user', JSON.stringify(u)); }
  function clearStoredUser() { localStorage.removeItem('tm_user'); }

  // DOM refs
  let authArea = document.getElementById('authArea');
  // Si el contenedor de auth está fuera del <nav>, lo ocultamos y creamos uno dentro del nav
  if (!nav.contains(authArea)) {
    if (authArea && authArea.parentElement) { authArea.parentElement.style.display = 'none'; }
    authArea = document.createElement('div');
    authArea.id = 'authArea';
    nav.appendChild(authArea);
  }
  const loginBtn = document.getElementById('loginBtn');
  const registerBtn = document.getElementById('registerBtn');

  const loginModal = document.getElementById('loginModal');
  const registerModal = document.getElementById('registerModal');
  const closeLogin = document.getElementById('closeLogin');
  const closeRegister = document.getElementById('closeRegister');
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');

  function renderAuthUI() {
    const user = getStoredUser();
    authArea.innerHTML = '';
    if (!user) {
      const wrap = document.createElement('div');
      wrap.style.display = 'flex';
      wrap.style.gap = '10px';
      const l = document.createElement('button'); l.textContent = 'Iniciar sesión'; l.id='loginBtn'; l.className='btn btn-outline';
      const r = document.createElement('button'); r.textContent = 'Registrarse'; r.id='registerBtn'; r.className='btn btn-primary';
      wrap.appendChild(l); wrap.appendChild(r);
      authArea.appendChild(wrap);
      l.addEventListener('click', () => openModal(loginModal));
      r.addEventListener('click', () => openModal(registerModal));
    } else {
      const wrap = document.createElement('div');
      wrap.className = 'userMenu';
      wrap.style.display = 'flex';
      wrap.style.alignItems = 'center';
      wrap.style.gap = '10px';

      const hi = document.createElement('span'); hi.textContent = `Hola, ${user.name}`;
      wrap.appendChild(hi);

      if ((user.role || 'cliente') === 'admin') {
        const panelBtn = document.createElement('button'); panelBtn.id = 'panelBtn'; panelBtn.className = 'btn btn-outline'; panelBtn.textContent = 'Panel';
        wrap.appendChild(panelBtn);
        panelBtn.addEventListener('click', () => { location.href = 'admin.html'; });
      } else {
        // Botón Mis Pedidos para clientes
        const pedidosBtn = document.createElement('button'); 
        pedidosBtn.id = 'pedidosBtn'; 
        pedidosBtn.className = 'btn btn-outline'; 
        pedidosBtn.textContent = 'Mis Pedidos';
        wrap.appendChild(pedidosBtn);
        pedidosBtn.addEventListener('click', () => { location.href = 'mis-pedidos.html'; });
      }

      const logoutBtn = document.createElement('button'); logoutBtn.id='logoutBtn'; logoutBtn.className='btn btn-primary'; logoutBtn.textContent = 'Cerrar sesión';
      wrap.appendChild(logoutBtn);
      authArea.appendChild(wrap);

      logoutBtn.addEventListener('click', () => {
        clearStoredUser();
        renderAuthUI();
        // volver al index
        if (location.pathname !== '/index.html' && !location.pathname.endsWith('/')) location.href = 'index.html';
        try { window.dispatchEvent(new CustomEvent('tm-auth-changed')); } catch {}
      });
    }
  }

  function openModal(modal) { 
    if(modal) {
      modal.style.setProperty('display', 'flex', 'important');
      modal.removeAttribute('hidden');
    }
  }
  function closeModal(modal) { 
    if(modal) {
      modal.style.setProperty('display', 'none', 'important');
      modal.setAttribute('hidden', '');
    }
  }
  
  // Asegurar que los modales estén cerrados al cargar
  if(loginModal) closeModal(loginModal);
  if(registerModal) closeModal(registerModal);

  // Events
  document.addEventListener('click', (e) => {
    if (e.target === loginModal) closeModal(loginModal);
    if (e.target === registerModal) closeModal(registerModal);
  });
  closeLogin.addEventListener('click', () => closeModal(loginModal));
  closeRegister.addEventListener('click', () => closeModal(registerModal));

  // El formulario de registro se maneja en index.html con mejor manejo de errores y limpieza del formulario
  // Por lo tanto, no manejamos el submit aquí para evitar conflictos

  loginForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const correo = document.getElementById('loginEmail').value.trim();
    const contrasena = document.getElementById('loginPassword').value;

    const fd = new FormData();
    fd.append('correo', correo);
    fd.append('contrasena', contrasena);
    try {
      const res = await fetch('http://localhost/Tandem_MG_final/iniciar_sesion.php', { method: 'POST', body: fd });
      const json = await res.json();
      if (!res.ok || !json.ok) { alert(json.mensaje || 'Credenciales inválidas'); return; }
      const u = json.usuario || {};
      setStoredUser({ id: u.id, name: u.nombre || u.correo, email: u.correo, role: u.rol || 'cliente' });
      closeModal(loginModal);
      renderAuthUI();
      
      // Si hay una personalización pendiente, abrirla
      if (window._pendingPersonalization) {
        const prodId = window._pendingPersonalization;
        delete window._pendingPersonalization;
        // Esperar un momento para que se cargue el modal
        setTimeout(() => {
          if (typeof openModalForProduct === 'function') {
            openModalForProduct(prodId);
          } else {
            console.warn('openModalForProduct no está disponible');
          }
        }, 300);
      }
      
      if ((u.rol || 'cliente') === 'admin') {
        location.href = 'admin.html';
      } else {
        // No redirigir si hay personalización pendiente
        if (!window._pendingPersonalization) {
          location.href = 'index.html';
        }
      }
      try { window.dispatchEvent(new CustomEvent('tm-auth-changed')); } catch {}
    } catch (e) {
      alert('Error de conexión');
    }
  });

  // Inicializar UI
  renderAuthUI();

  // Exponer helper para otros módulos (products.js) para verificar login
  window.TMAuth = {
    getUser: getStoredUser,
    requireLogin: function (onOk) {
      const u = getStoredUser();
      if (!u) {
        openModal(loginModal);
        return false;
      }
      if (onOk) onOk(u);
      return true;
    }
  };

})();