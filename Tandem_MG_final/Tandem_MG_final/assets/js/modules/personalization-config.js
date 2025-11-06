// Configuraciones de personalización por categoría
export const personalizationConfig = {
  // Arreglos (categoria_id = 1)
  1: {
    basePrice: 200,
    groups: [
      {
        title: "Tipo de Arreglo",
        type: "single",
        options: [
          { label: "Arreglo Normal", price: 0 },
          { label: "Caja Sorpresa", price: 50 }
        ]
      },
      {
        title: "Dulces Incluidos (mínimo 10, máximo 15)",
        type: "dulces-count",
        min: 10,
        max: 15,
        pricePerUnit: 5 // $5 por dulce adicional sobre el mínimo
      },
      {
        title: "Extras",
        type: "multi",
        options: [
          { label: "Fragancia de vainilla", price: 25 },
          { label: "Frasco con cacahuates", price: 30 },
          { label: "Cuadro fotográfico personalizado", price: 50, personalizable: true, personalizacionType: 'imagenes' },
          { label: "Arreglo floral mediano", price: 60 },
          { label: "Tarjeta con dedicatoria", price: 10, personalizable: true, personalizacionType: 'texto' }
        ]
      },
      {
        title: "Personalizar Cuadro Fotográfico (subir imágenes, máx. 10)",
        type: "file-upload-multiple",
        accept: "image/*",
        multiple: true,
        maxFiles: 10,
        showWhen: { extra: "Cuadro fotográfico personalizado" },
        hidden: true
      },
      {
        title: "Personalizar Tarjeta con Dedicatoria",
        type: "texto-dedicatoria",
        placeholder: "Escribe tu dedicatoria aquí...",
        showWhen: { extra: "Tarjeta con dedicatoria" },
        hidden: true
      }
    ]
  },
  // Fotografías mini (categoria_id = 2)
  2: {
    basePrice: 50,
    groups: [
      {
        title: "Formato",
        type: "single",
        options: [
          { label: "Polaroid", price: 0 },
          { label: "Mini imán", price: 15 }
        ]
      },
      {
        title: "Papel",
        type: "single",
        options: [
          { label: "Mate", price: 0 },
          { label: "Brillante", price: 10 }
        ]
      },
      {
        title: "Extras",
        type: "multi",
        options: [
          { label: "Texto decorativo", price: 10, requiereTexto: true },
          { label: "Marco mini", price: 25 }
        ]
      },
      {
        title: "Subir fotografía",
        type: "file-upload",
        accept: "image/*"
      },
      {
        title: "Texto decorativo (máximo 20 palabras)",
        type: "texto-decorativo",
        maxWords: 20,
        showWhen: { group: 2, option: 0 } // cuando se selecciona "Texto decorativo"
      }
    ]
  },
  // Cuadros fotográficos (categoria_id = 3)
  3: {
    basePrice: 180,
    groups: [
      {
        title: "Tamaño del cuadro",
        type: "single",
        options: [
          { label: "20x30", price: 0 },
          { label: "30x40", price: 80 }
        ]
      },
      {
        title: "Marco",
        type: "single",
        options: [
          { label: "Madera natural", price: 0 },
          { label: "Negro", price: 20 },
          { label: "Dorado", price: 30 }
        ]
      },
      {
        title: "Cristal",
        type: "single",
        options: [
          { label: "Normal", price: 0 },
          { label: "Antirreflejo", price: 60 }
        ]
      },
      {
        title: "Subir fotografías (máximo 10)",
        type: "file-upload-multiple",
        accept: "image/*",
        multiple: true,
        maxFiles: 10
      }
    ]
  },
  // Taza personalizada (categoria_id = 4)
  4: {
    basePrice: 100,
    groups: [
      {
        title: "Tipo",
        type: "single",
        options: [
          { label: "Cerámica blanca", price: 0 },
          { label: "Mágica", price: 70 }
        ]
      },
      {
        title: "Impresión",
        type: "single",
        options: [
          { label: "Una cara", price: 0 },
          { label: "Dos caras", price: 25 }
        ]
      },
      {
        title: "Subir diseño o fotografía",
        type: "file-upload",
        accept: "image/*",
        multiple: false
      }
    ]
  },
  // Invitaciones (categoria_id = 5)
  5: {
    basePrice: 100,
    groups: [
      {
        title: "Formato",
        type: "single",
        options: [
          { label: "Físico", price: 0, requiresQuantity: true },
          { label: "Digital", price: 0 }
        ]
      },
      {
        title: "Estilo",
        type: "single",
        options: [
          { label: "Minimalista", price: 0 },
          { label: "Elegante", price: 15 }
        ]
      },
      {
        title: "Cantidad (solo físico, primera gratis, adicionales $20 c/u)",
        type: "quantity",
        min: 1,
        extraPrice: 20,
        showWhen: { group: 0, option: 0 } // cuando se selecciona "Físico"
      },
      {
        title: "Descripción de tu invitación",
        type: "descripcion-invitacion",
        placeholder: "Describe cómo quieres tu invitación: estilo, colores, mensaje, etc."
      },
      {
        title: "Personalización",
        type: "invitation-custom",
        fields: [
          { name: "font", label: "Tipo de letra", type: "select", options: ["Arial", "Times New Roman", "Courier", "Georgia", "Comic Sans"] },
          { name: "message", label: "Mensaje", type: "textarea" },
          { name: "color", label: "Color", type: "color" },
          { name: "images", label: "Subir imágenes", type: "file", multiple: true, accept: "image/*" }
        ]
      }
    ]
  },
  // Regalos de temporada (categoria_id = 6)
  6: {
    basePrice: 200,
    groups: [
      {
        title: "Tipo de Arreglo",
        type: "single",
        options: [
          { label: "Arreglo Normal", price: 0 },
          { label: "Caja Sorpresa", price: 50 }
        ]
      },
      {
        title: "Dulces Incluidos (mínimo 10, máximo 15)",
        type: "dulces-count",
        min: 10,
        max: 15,
        pricePerUnit: 5
      },
      {
        title: "Extras",
        type: "multi",
        options: [
          { label: "Fragancia de vainilla", price: 25 },
          { label: "Frasco con cacahuates", price: 30 },
          { label: "Cuadro fotográfico personalizado", price: 50, personalizable: true },
          { label: "Arreglo floral mediano", price: 60 },
          { label: "Tarjeta con dedicatoria", price: 10, personalizable: true }
        ]
      }
    ]
  }
};

