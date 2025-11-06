// Cargar subproductos desde BD
export async function loadSubproductos(categoriaId, tipo = null) {
  try {
    let url = `http://localhost/Tandem_MG_final/subproductos_list.php?categoria_id=${categoriaId}`;
    if (tipo) {
      url += `&tipo=${tipo}`;
    }
    const res = await fetch(url);
    const json = await res.json();
    return Array.isArray(json) ? json : [];
  } catch(e) {
    console.error('Error al cargar subproductos:', e);
    return [];
  }
}

// Convertir subproductos de BD a formato de configuración
export function convertSubproductosToConfig(subproductos) {
  const config = {
    tipos_arreglo: [],
    dulces: [],
    extras: [],
    otros: []
  };
  
  subproductos.forEach(sp => {
    const item = {
      label: sp.nombre,
      price: parseFloat(sp.precio) || 0,
      personalizable: sp.personalizable == 1 || sp.personalizable === '1'
    };
    
    if (sp.tipo === 'tipo_arreglo') {
      config.tipos_arreglo.push(item);
    } else if (sp.tipo === 'dulce') {
      config.dulces.push(item);
    } else if (sp.tipo === 'extra') {
      // Excluir Arreglo Normal y Caja Sorpresa de los extras
      if (!sp.nombre.includes('Arreglo Normal') && !sp.nombre.includes('Caja Sorpresa')) {
        config.extras.push(item);
      }
    } else {
      config.otros.push(item);
    }
  });
  
  return config;
}

