export function initContactForm(){
  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  if(!form) return;
  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    if(!data.name || !data.email || !data.message){
      status.textContent = "Por favor completa todos los campos.";
      return;
    }
    status.textContent = "Enviado (demo). Pronto nos pondremos en contacto.";
    form.reset();
    setTimeout(()=> status.textContent = "", 4000);
  });
}
