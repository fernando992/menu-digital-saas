export const DEFAULT_THEME = {
  primaryColor: '#EA580C',
  bgColor: '#FAF8F5',
  cardBgColor: '#FFFFFF',
  textColor: '#1C1917',
  cardShape: 'rounded', // 'rounded' | 'square' | 'pill'
  cardLayout: 'list-compact', // 'list-compact' | 'grid-2' | 'hero-large'
}

export const THEME_PRESETS = [
  {
    id: 'burger-fuego',
    name: 'Burger Fuego',
    primaryColor: '#EA580C',
    bgColor: '#FAF8F5',
    cardBgColor: '#FFFFFF',
    textColor: '#1C1917',
  },
  {
    id: 'cafeteria-tostada',
    name: 'Cafetería Tostada',
    primaryColor: '#854D27',
    bgColor: '#F6F1EA',
    cardBgColor: '#FFFDF9',
    textColor: '#261C15',
  },
  {
    id: 'pizzeria-italiana',
    name: 'Pizzería Italiana',
    primaryColor: '#B91C1C',
    bgColor: '#FAF7F2',
    cardBgColor: '#FFFFFF',
    textColor: '#1C1917',
  },
  {
    id: 'sushi-minimal',
    name: 'Sushi Minimal',
    primaryColor: '#18181B',
    bgColor: '#F7F7F5',
    cardBgColor: '#FFFFFF',
    textColor: '#18181B',
  },
  {
    id: 'postres-pastel',
    name: 'Postres Pastel',
    primaryColor: '#DB2777',
    bgColor: '#FDF4F5',
    cardBgColor: '#FFFFFF',
    textColor: '#3B1D2A',
  },
]

export const DEFAULT_STORE = {
  name: 'Brasa & Grano',
  tagline: 'Smash burgers al carbón, masa madre y café de especialidad recién tostado.',
  coverUrl:
    'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1400&q=85',
  avatarUrl:
    'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=400&q=85',
  isOpen: true,
  schedule: 'Mar – Dom · 12:00 pm a 10:30 pm',
  prepTime: '20 – 30 min',
  address: 'Av. Principal de Las Mercedes, Calle París, Local 4B, Caracas',
  mapUrl: 'https://maps.google.com/?q=Las+Mercedes+Caracas',
  whatsappNumber: '584121234567',
  deliveryFee: 3.0,
  instagram: '@brasaygrano',
  deliveryEnabled: true,
  pickupEnabled: true,
  paymentMethods: ['Pago Móvil', 'Zelle', 'Efectivo', 'Binance'],
}

export const DEFAULT_CATEGORIES = [
  { id: 'all', name: 'Todas' },
  { id: 'burgers', name: 'Burgers' },
  { id: 'pizzas', name: 'Pizzas' },
  { id: 'cafes', name: 'Cafés' },
  { id: 'bebidas', name: 'Bebidas' },
]

export const DEFAULT_PRODUCTS = [
  {
    id: 'smash-trufada',
    categoryId: 'burgers',
    name: 'Doble Smash Trufada',
    description:
      'Doble carne Angus de 90g con costra crujiente, cheddar madurado, cebolla caramelizada en café y mayo de trufa en pan brioche tostado.',
    price: 11.5,
    image:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85',
    recommended: true,
    badge: 'Más pedida',
    extras: [
      { id: 'extra-carne', name: 'Carne smash adicional (90g)', price: 3.0 },
      { id: 'extra-tocineta', name: 'Tocineta ahumada crujiente', price: 2.0 },
      { id: 'extra-cheddar', name: 'Extra queso cheddar', price: 1.5 },
      { id: 'extra-papas', name: 'Papas rústicas con romero', price: 3.5 },
    ],
  },
  {
    id: 'burger-ahumada',
    categoryId: 'burgers',
    name: 'Crispy Bacon & Maple',
    description:
      'Carne Angus a la plancha, doble tocineta glaseada en miel de maple, pepinillos artesanales, queso americano y salsa de la casa.',
    price: 10.5,
    image:
      'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=85',
    recommended: false,
    badge: null,
    extras: [
      { id: 'extra-carne', name: 'Carne smash adicional (90g)', price: 3.0 },
      { id: 'extra-huevo', name: 'Huevo frito de granja', price: 1.5 },
      { id: 'extra-papas', name: 'Papas rústicas con romero', price: 3.5 },
    ],
  },
  {
    id: 'burger-pollo-crunch',
    categoryId: 'burgers',
    name: 'Pollo Crunch Honey Mustard',
    description:
      'Pechuga marinada 24h en suero de leche, rebozado dorado súper crujiente, coleslaw fresco de repollo morado y mostaza dulce.',
    price: 9.5,
    image:
      'https://images.unsplash.com/photo-1615557960916-5f4791effe9d?auto=format&fit=crop&w=900&q=85',
    recommended: false,
    badge: 'Crujiente',
    extras: [
      { id: 'extra-tocineta', name: 'Tocineta ahumada crujiente', price: 2.0 },
      { id: 'extra-jalapenos', name: 'Jalapeños encurtidos', price: 1.0 },
      { id: 'extra-papas', name: 'Papas rústicas con romero', price: 3.5 },
    ],
  },
  {
    id: 'pizza-diavola-miel',
    categoryId: 'pizzas',
    name: 'Pepperoni & Miel Picante',
    description:
      'Masa madre de 48h fermentación al horno de piedra, salsa San Marzano, fior di latte, pepperoni curado en copa y miel infusionada con chile.',
    price: 14.0,
    image:
      'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=900&q=85',
    recommended: true,
    badge: 'Favorita',
    extras: [
      { id: 'extra-burrata', name: 'Burrata fresca entera', price: 4.5 },
      { id: 'extra-miel', name: 'Potecito extra de miel picante', price: 1.5 },
      { id: 'extra-borde', name: 'Dip de ajo rostizado para bordes', price: 1.5 },
    ],
  },
  {
    id: 'pizza-margherita',
    categoryId: 'pizzas',
    name: 'Margherita Verace',
    description:
      'Tomate triturado italiano, mozzarella fresca de búfala, hojas de albahaca dulce, escamas de sal marina y aceite de oliva virgen extra.',
    price: 12.0,
    image:
      'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=85',
    recommended: false,
    badge: 'Clásica',
    extras: [
      { id: 'extra-prosciutto', name: 'Prosciutto di Parma', price: 4.0 },
      { id: 'extra-rucula', name: 'Rúcula fresca y parmesano', price: 2.0 },
      { id: 'extra-borde', name: 'Dip de ajo rostizado para bordes', price: 1.5 },
    ],
  },
  {
    id: 'cafe-flat-white',
    categoryId: 'cafes',
    name: 'Flat White de Especialidad',
    description:
      'Doble espresso de origen Mérida (tueste medio, notas a cacao y avellana) con leche texturizada sedosa de 180ml.',
    price: 4.0,
    image:
      'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=900&q=85',
    recommended: true,
    badge: 'Origen Mérida',
    extras: [
      { id: 'extra-avena', name: 'Leche de avena barista', price: 1.0 },
      { id: 'extra-shot', name: 'Shot adicional de espresso', price: 1.25 },
      { id: 'extra-vainilla', name: 'Sirope artesanal de vainilla', price: 0.75 },
    ],
  },
  {
    id: 'cafe-iced-latte-caramelo',
    categoryId: 'cafes',
    name: 'Iced Salted Caramel Latte',
    description:
      'Espresso doble sobre hielo cristalino, leche fría y caramelo salado hecho en casa con mantequilla dorada.',
    price: 4.75,
    image:
      'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=85',
    recommended: true,
    badge: 'Refrescante',
    extras: [
      { id: 'extra-avena', name: 'Leche de avena barista', price: 1.0 },
      { id: 'extra-almendra', name: 'Leche de almendras', price: 1.0 },
      { id: 'extra-shot', name: 'Shot adicional de espresso', price: 1.25 },
    ],
  },
  {
    id: 'cafe-cinnamon-roll',
    categoryId: 'cafes',
    name: 'Cold Brew Tonic Naranja',
    description:
      'Extracción en frío de 18 horas servida sobre agua tónica artesanal, rodaja de naranja deshidratada y toque de romero.',
    price: 4.5,
    image:
      'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=900&q=85',
    recommended: false,
    badge: null,
    extras: [
      { id: 'extra-shot', name: 'Shot adicional de espresso', price: 1.25 },
    ],
  },
  {
    id: 'bebida-limonada-hierbabuena',
    categoryId: 'bebidas',
    name: 'Limonada de Hierbabuena & Jengibre',
    description:
      'Limón criollo recién exprimido, infusión natural de jengibre fresco, hojas de hierbabuena y hielo picado.',
    price: 3.5,
    image:
      'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=85',
    recommended: false,
    badge: 'Natural',
    extras: [
      { id: 'extra-gas', name: 'Con agua con gas', price: 0.75 },
      { id: 'extra-sin-azucar', name: 'Endulzada con stevia', price: 0 },
    ],
  },
  {
    id: 'bebida-te-durazno',
    categoryId: 'bebidas',
    name: 'Té Helado de Durazno & Flor de Jamaica',
    description:
      'Infusión fría de hibisco y té negro con reducción artesanal de durazno maduro y un toque cítrico.',
    price: 3.75,
    image:
      'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=900&q=85',
    recommended: false,
    badge: null,
    extras: [
      { id: 'extra-sin-azucar', name: 'Sin azúcar añadida', price: 0 },
    ],
  },
]
