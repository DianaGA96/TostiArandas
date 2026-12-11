// =============================================================================
// Datos semilla y respaldo local — Exclusivo para TostyArandas
// Frituras y botanas artesanales en Arandas, Tepatitlán y rancherías de Jalisco
// =============================================================================

export const PRODUCT_CATEGORIES = [
  'Todos',
  'Frituras Clásicas',
  'Picantes y Especiales',
  'Paquetes para Eventos',
];

export const ADMIN_CATEGORIES = [
  'Frituras Clásicas',
  'Picantes y Especiales',
  'Paquetes para Eventos',
];

export const EVENT_PACKAGES = [
  {
    id: 'pkg-100',
    guests: '100 personas',
    title: 'Paquete Fiesta 100',
    subtitle: 'Ideal para bautizos, cumpleaños y reuniones familiares',
    badge: 'Más pedido en reuniones',
    includes: [
      '100 bolsitas surtidas o presentación a granel lista para servir',
      'Hasta 4 sabores a elegir (clásicos y picantes)',
      'Empaque sellado fresco del día',
      'Entrega directa en salón o domicilio en Arandas',
    ],
    recommendedMix: 'Papas Clásicas con Sal, Chicharrones de Harina, Churritos Fuego y Cacahuates Enchilados',
    highlight: false,
  },
  {
    id: 'pkg-500',
    guests: '500 personas',
    title: 'Paquete Gran Evento 500',
    subtitle: 'Perfecto para XV años, bodas y fiestas patronales',
    badge: 'Favorito para XV Años y Bodas',
    includes: [
      '500 porciones individuales o charolas de mayoreo para mesas',
      'Hasta 6 sabores artesanales combinados',
      'Precio especial de mayoreo con producción programada',
      'Entrega puntual en salones de Arandas, Tepatitlán y rancherías',
    ],
    recommendedMix: 'Mix completo TostyArandas: Papas Sal, Papas Adobadas, Chicharrones, Churritos y Cacahuates',
    highlight: true,
  },
  {
    id: 'pkg-1000',
    guests: '1,000+ personas',
    title: 'Abasto Masivo 1,000+',
    subtitle: 'Bodas multitudinarias, jaripeos, ferias y eventos empresariales',
    badge: 'Capacidad Industrial Artesanal',
    includes: [
      '1,000+ porciones con producción dedicada y frescura garantizada',
      'Surtido personalizado según el perfil de tus invitados',
      'Logística programada con unidad propia hasta el salón o rancho',
      'Atención directa para organizadores y salones de fiestas',
    ],
    recommendedMix: 'Surtido personalizado de toda la línea TostyArandas',
    highlight: false,
  },
];

export const MOCK_PRODUCTS = [
  {
    id: 'prod-papas-sal',
    name: 'Papas Caseras con Sal de Mar',
    category: 'Frituras Clásicas',
    weight: 'Bolsa 250 g / Mayoreo 1 kg',
    description:
      'Hojuelas doradas de papa natural cortadas al punto exacto, crujientes y sazonadas con sal de mar fina. Un clásico irresistible que nunca falla en las mesas.',
    price: 45,
    wholesalePrice: 145,
    showPrice: true,
    featured: true,
    tag: 'Más Vendido',
    imageUrl: '/images/papas-clasicas.jpg',
  },
  {
    id: 'prod-chicharrones-harina',
    name: 'Chicharrones de Harina Artesanales',
    category: 'Frituras Clásicas',
    weight: 'Bolsa 200 g / Costal 1.5 kg',
    description:
      'Rueditas, cuadritos y palitos inflados al momento, ligeros y súper crujientes. Listos para acompañar con salsa picante y limón recién exprimido.',
    price: 38,
    wholesalePrice: 120,
    showPrice: true,
    featured: true,
    tag: 'Tradición Alteña',
    imageUrl: '/images/chicharrones-harina.jpg',
  },
  {
    id: 'prod-papas-adobadas',
    name: 'Papas Onduladas Adobadas Chile y Limón',
    category: 'Picantes y Especiales',
    weight: 'Bolsa 250 g / Mayoreo 1 kg',
    description:
      'Corte ondulado extra crujiente cubierto con nuestra receta secreta de chile guajillo, especias y un toque ácido de limón fresco.',
    price: 48,
    wholesalePrice: 155,
    showPrice: true,
    featured: true,
    tag: 'Picositas',
    imageUrl: '/images/papas-adobadas.jpg',
  },
  {
    id: 'prod-churritos-fuego',
    name: 'Churritos de Maíz Fuego y Limón',
    category: 'Picantes y Especiales',
    weight: 'Bolsa 300 g / Mayoreo 1 kg',
    description:
      'Crujientes churritos de maíz nixtamalizado bañados en chilito picoso y limón. La botana favorita para abrir apetito en fiestas y reuniones.',
    price: 40,
    wholesalePrice: 130,
    showPrice: true,
    featured: false,
    tag: 'Sabor Intenso',
    imageUrl: '/images/churritos-fuego.jpg',
  },
  {
    id: 'prod-cacahuates-enchilados',
    name: 'Cacahuates Enchilados de la Casa',
    category: 'Picantes y Especiales',
    weight: 'Bolsa 350 g / Mayoreo 1 kg',
    description:
      'Cacahuate seleccionado tostado al punto con cobertura de chile de árbol, ajo dorado y limón. Perfectos para barra de botanas y coctelería.',
    price: 55,
    wholesalePrice: 165,
    showPrice: false,
    featured: false,
    tag: 'Receta Especial',
    imageUrl: '/images/churritos-fuego.jpg',
  },
  {
    id: 'prod-mix-fiesta-100',
    name: 'Paquete Botana para 100 Personas',
    category: 'Paquetes para Eventos',
    weight: '100 porciones surtidas',
    description:
      'Combinación equilibrada de papas con sal, chicharrones de harina, churritos y cacahuates enchilados. Empacado el mismo día de tu celebración.',
    price: 1450,
    wholesalePrice: 1350,
    showPrice: true,
    featured: true,
    tag: '100 Personas',
    imageUrl: '/images/paquete-eventos.jpg',
  },
  {
    id: 'prod-mix-evento-500',
    name: 'Paquete Gran Evento 500 Personas',
    category: 'Paquetes para Eventos',
    weight: '500 porciones + entrega en salón',
    description:
      'Nuestro paquete estrella para bodas y XV años en Arandas y Tepatitlán. Incluye 5 sabores a elegir y logística directa al salón de fiestas.',
    price: 6200,
    wholesalePrice: 5800,
    showPrice: false,
    featured: true,
    tag: '500 Personas',
    imageUrl: '/images/paquete-eventos.jpg',
  },
  {
    id: 'prod-mix-masivo-1000',
    name: 'Abasto Evento Masivo 1,000+ Personas',
    category: 'Paquetes para Eventos',
    weight: '1,000+ porciones personalizadas',
    description:
      'Cotización preferencial de fábrica para bodas grandes, ferias, salones y organizadores. Producción fresca programada y reparto garantizado.',
    price: 11500,
    wholesalePrice: 10800,
    showPrice: false,
    featured: false,
    tag: '1,000+ Personas',
    imageUrl: '/images/paquete-eventos.jpg',
  },
];

export const MOCK_VENUES = [
  {
    id: 'venue-1',
    name: 'Salón Hacienda Los Altos',
    municipality: 'Arandas, Jal.',
    capacity: 'Hasta 800 invitados',
    eventTypes: 'Bodas y XV Años',
    highlight: 'Entregas semanales para mesas de botanas y tornabodas.',
  },
  {
    id: 'venue-2',
    name: 'Terraza Campestre El Agave',
    municipality: 'Arandas, Jal.',
    capacity: 'Hasta 500 invitados',
    eventTypes: 'Bodas, Bautizos y Graduaciones',
    highlight: 'Abasto directo en presentaciones a granel y bolsitas individuales.',
  },
  {
    id: 'venue-3',
    name: 'Salón Real de Tepa',
    municipality: 'Tepatitlán, Jal.',
    capacity: 'Hasta 1,200 invitados',
    eventTypes: 'Eventos Masivos y Convenciones',
    highlight: 'Surtido programado para eventos de 500 a 1,000+ personas.',
  },
  {
    id: 'venue-4',
    name: 'Jardín de Eventos Santa María',
    municipality: 'Santa María del Valle',
    capacity: 'Hasta 400 invitados',
    eventTypes: 'Fiestas Familiares y XV Años',
    highlight: 'Entrega puntual en rancherías y comunidades cercanas.',
  },
  {
    id: 'venue-5',
    name: 'Salón Quinta San José',
    municipality: 'Arandas, Jal.',
    capacity: 'Hasta 600 invitados',
    eventTypes: 'Bodas y Aniversarios',
    highlight: 'Proveedor recurrente de frituras frescas y cacahuates enchilados.',
  },
  {
    id: 'venue-6',
    name: 'Casino Ganadero y Lienzo Charro',
    municipality: 'Región Los Altos',
    capacity: '1,000+ invitados',
    eventTypes: 'Jaripeos, Ferias y Fiestas Patronales',
    highlight: 'Capacidad de respuesta rápida para grandes volúmenes de botana.',
  },
];

export const MOCK_ROUTES = [
  {
    id: 'route-jalisco-altos-sur',
    state: 'Jalisco',
    zone: 'Los Altos Sur',
    localities: [
      'Arandas',
      'Tepatitlán de Morelos',
      'Capilla de Guadalupe',
      'San José de Gracia',
      'Pegueros',
      'San Ignacio Cerro Gordo',
      'Atotonilco el Alto',
      'San Francisco de Asís',
      'Jesús María',
      'San Miguel el Alto',
      'San Julián',
      'Jalostotitlán',
      'Valle de Guadalupe',
      'Cañadas de Obregón',
    ],
  },
  {
    id: 'route-jalisco-altos-norte-cienega',
    state: 'Jalisco',
    zone: 'Los Altos Norte y La Ciénega',
    localities: [
      'Lagos de Moreno',
      'San Juan de los Lagos',
      'Zapotlanejo',
      'Tototlán',
      'Ocotlán',
      'Jamay',
      'La Barca',
      'Ayotlán',
      'Betania',
      'Degollado',
    ],
  },
  {
    id: 'route-guanajuato',
    state: 'Guanajuato',
    zone: 'Corredor Poniente de Guanajuato',
    localities: ['San Francisco del Rincón', 'Cuerámaro'],
  },
  {
    id: 'route-michoacan',
    state: 'Michoacán',
    zone: 'Zona Norte de Michoacán',
    localities: ['La Piedad'],
  },
];

export const DEFAULT_SETTINGS = {
  brandName: 'TostyArandas',
  phoneDisplay: '348 104 6705',
  phoneRaw: '523481046705',
  whatsappNumber: '523481046705',
  address: 'Zona Centro, Arandas, Jalisco, México (Punto de venta y entregas a domicilio)',
  secondaryBranch: 'Rutas activas hacia Tepatitlán y rancherías de Los Altos',
  hoursWeekdays: 'Lunes a Sábado: 9:00 a.m. – 7:30 p.m.',
  hoursSunday: 'Domingos y Eventos: 9:00 a.m. – 3:00 p.m. (entregas programadas)',
  facebookUrl: 'https://facebook.com',
  instagramUrl: 'https://instagram.com',
  tiktokUrl: 'https://tiktok.com',
  heroBadge: 'Menudeo y Mayoreo para Eventos · 100, 500 y 1,000+ personas',
};
