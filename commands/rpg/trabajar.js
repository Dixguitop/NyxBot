import {
  getUsuario,
  agregarMonedas,
  agregarXp,
  ponerCooldown,
  obtenerCooldown,
  formatearTiempoRestante,
  factorEfecto,
  tieneSuerteAbsoluta,
} from '../../database/rpgDatabase.js';
import { resolverId } from '../../utils/resolverId.js';
import { factorSuerte } from '../../database/suerte.js';

const COOLDOWN_MS = 60 * 60 * 1000;

const TRABAJOS_FACILES = [
  { texto: 'Repartiste pedidos en bicicleta', emoji: '🚲', min: 500, max: 800, xp: 400 },
  { texto: 'Ayudaste en un puesto de mercado', emoji: '🧺', min: 500, max: 750, xp: 350 },
  { texto: 'Cuidaste mascotas del vecindario', emoji: '🐶', min: 500, max: 850, xp: 380 },
  { texto: 'Lavaste autos en el barrio', emoji: '🚗', min: 500, max: 700, xp: 320 },
  { texto: 'Repartiste volantes publicitarios', emoji: '📄', min: 500, max: 650, xp: 300 },
  { texto: 'Paseaste perros del vecindario', emoji: '🐕', min: 500, max: 650, xp: 280 },
  { texto: 'Repartiste pizzas en tu bicicleta', emoji: '🍕', min: 500, max: 660, xp: 280 },
  { texto: 'Cortaste el césped de varias casas', emoji: '🌿', min: 500, max: 660, xp: 290 },
  { texto: 'Pintaste una cerca de madera', emoji: '🎨', min: 500, max: 670, xp: 290 },
  { texto: 'Ayudaste en una mudanza pequeña', emoji: '📦', min: 500, max: 670, xp: 290 },
  { texto: 'Vendiste helados en el parque', emoji: '🍦', min: 500, max: 680, xp: 290 },
  { texto: 'Cuidaste niños por la tarde', emoji: '🧒', min: 500, max: 680, xp: 300 },
  { texto: 'Hiciste mandados para un anciano', emoji: '🛍️', min: 500, max: 690, xp: 300 },
  { texto: 'Lavaste platos en un restaurante', emoji: '🍽️', min: 500, max: 690, xp: 300 },
  { texto: 'Repartiste correspondencia del barrio', emoji: '✉️', min: 500, max: 700, xp: 310 },
  { texto: 'Ayudaste en las labores de una granja', emoji: '🚜', min: 500, max: 700, xp: 310 },
  { texto: 'Vendiste flores en un semáforo', emoji: '💐', min: 500, max: 710, xp: 310 },
  { texto: 'Hiciste jardinería en un condominio', emoji: '🌱', min: 500, max: 710, xp: 310 },
  { texto: 'Ordenaste los libros de una biblioteca', emoji: '📚', min: 500, max: 720, xp: 320 },
  { texto: 'Serviste mesas en una cafetería', emoji: '☕', min: 500, max: 720, xp: 320 },
  { texto: 'Ayudaste en un taller mecánico', emoji: '🔧', min: 500, max: 730, xp: 320 },
  { texto: 'Hiciste disfraces para una fiesta infantil', emoji: '🎭', min: 500, max: 730, xp: 330 },
  { texto: 'Repartiste volantes de un gimnasio', emoji: '💪', min: 500, max: 740, xp: 330 },
  { texto: 'Diste globos en un centro comercial', emoji: '🎈', min: 500, max: 740, xp: 330 },
  { texto: 'Vendiste manualidades hechas a mano', emoji: '🧵', min: 500, max: 750, xp: 330 },
  { texto: 'Ayudaste en un puesto de tacos', emoji: '🌮', min: 500, max: 750, xp: 340 },
  { texto: 'Repartiste folletos de un festival', emoji: '🎪', min: 500, max: 760, xp: 340 },
  { texto: 'Paseaste caballos en un rancho', emoji: '🐴', min: 500, max: 760, xp: 340 },
  { texto: 'Ayudaste en un lavadero de autos', emoji: '🚙', min: 500, max: 770, xp: 350 },
  { texto: 'Fuiste mesero en una boda pequeña', emoji: '🥂', min: 500, max: 770, xp: 350 },
  { texto: 'Ayudaste a mudar muebles pesados', emoji: '🛋️', min: 500, max: 780, xp: 350 },
  { texto: 'Limpiaste ventanas de un edificio bajo', emoji: '🪟', min: 500, max: 780, xp: 350 },
  { texto: 'Cuidaste un jardín botánico', emoji: '🌸', min: 500, max: 790, xp: 360 },
  { texto: 'Vendiste boletos de una rifa', emoji: '🎟️', min: 500, max: 790, xp: 360 },
  { texto: 'Trabajaste de niñero un fin de semana', emoji: '🍼', min: 500, max: 800, xp: 360 },
  { texto: 'Recogiste basura de un parque comunitario', emoji: '🗑️', min: 500, max: 800, xp: 370 },
  { texto: 'Atendiste un puesto de jugos naturales', emoji: '🥤', min: 500, max: 810, xp: 370 },
  { texto: 'Lavaste ropa a domicilio', emoji: '🧺', min: 500, max: 810, xp: 370 },
  { texto: 'Armaste muebles de una tienda sueca', emoji: '🪑', min: 500, max: 820, xp: 370 },
  { texto: 'Fuiste barista por un día', emoji: '☕', min: 500, max: 820, xp: 380 },
  { texto: 'Repartiste muestras gratis en el súper', emoji: '🛒', min: 500, max: 830, xp: 380 },
  { texto: 'Hiciste de payaso en un cumpleaños', emoji: '🤡', min: 500, max: 830, xp: 380 },
  { texto: 'Ayudaste a pintar la fachada de una casa', emoji: '🏠', min: 500, max: 840, xp: 390 },
  { texto: 'Fuiste fotógrafo de un evento escolar', emoji: '📸', min: 500, max: 840, xp: 390 },
  { texto: 'Organizaste un garage sale para un vecino', emoji: '🏷️', min: 500, max: 850, xp: 390 },
  { texto: 'Fuiste guía en un museo pequeño', emoji: '🖼️', min: 500, max: 850, xp: 390 },
  { texto: 'Limpiaste la alberca de un vecino', emoji: '🏊', min: 500, max: 860, xp: 400 },
  { texto: 'Paseaste perros grandes por el parque', emoji: '🐕‍🦺', min: 500, max: 860, xp: 400 },
  { texto: 'Atendiste un puesto de comida rápida', emoji: '🍔', min: 500, max: 870, xp: 400 },
  { texto: 'Repartiste balones de gas a domicilio', emoji: '🔥', min: 500, max: 870, xp: 410 },
  { texto: 'Ayudaste a plantar árboles en el parque', emoji: '🌳', min: 500, max: 880, xp: 410 },
  { texto: 'Fuiste asistente en una peluquería', emoji: '💇', min: 500, max: 880, xp: 410 },
  { texto: 'Ayudaste a descargar un camión de mercancía', emoji: '📦', min: 500, max: 890, xp: 410 },
  { texto: 'Vendiste café en un puesto ambulante', emoji: '☕', min: 500, max: 890, xp: 420 },
  { texto: 'Repartiste periódicos temprano en la mañana', emoji: '📰', min: 500, max: 900, xp: 420 },
];

const TRABAJOS_MEDIOS = [
  { texto: 'Programaste un pequeño script para un cliente', emoji: '💻', min: 9000, max: 15000, xp: 70 },
  { texto: 'Diste clases particulares', emoji: '📚', min: 850, max: 14000, xp: 65000 },
  { texto: 'Reparaste un celular', emoji: '🔧', min: 900, max: 1450000, xp: 68000 },
  { texto: 'Encontraste una billetera y la devolviste, te dieron recompensa', emoji: '👛', min: 800, max: 1600, xp: 70000 },
  { texto: 'Diseñaste un logo para una tienda', emoji: '🎨', min: 900, max: 1500, xp: 70000 },
  { texto: 'Instalaste cámaras de seguridad', emoji: '📹', min: 950, max: 1550, xp: 72000 },
  { texto: 'Armaste una página web para un negocio', emoji: '🌐', min: 800, max: 1400, xp: 58000 },
  { texto: 'Diste asesoría fiscal a un pequeño local', emoji: '📊', min: 800, max: 1410, xp: 58000 },
  { texto: 'Repararaste el aire acondicionado de una oficina', emoji: '❄️', min: 810, max: 142000, xp: 5900 },
  { texto: 'Diseñaste el menú de un restaurante', emoji: '📋', min: 810, max: 1430, xp: 59000 },
  { texto: 'Instalaste paneles solares en una casa', emoji: '☀️', min: 820, max: 1440, xp: 60000 },
  { texto: 'Grabaste el video promocional de una marca', emoji: '🎥', min: 820, max: 1450, xp: 60000 },
  { texto: 'Editaste las fotos de una boda', emoji: '🖼️', min: 820, max: 1460, xp: 60000 },
  { texto: 'Organizaste el inventario de una bodega', emoji: '📦', min: 830, max: 1470, xp: 61000 },
  { texto: 'Diste clases de manejo a un principiante', emoji: '🚗', min: 830, max: 1480, xp: 61000 },
  { texto: 'Traduciste documentos legales', emoji: '📄', min: 840, max: 1490, xp: 62000 },
  { texto: 'Reparaste la tubería de una casa', emoji: '🚰', min: 840, max: 1500, xp: 62000 },
  { texto: 'Hiciste el catering de un evento corporativo', emoji: '🍽️', min: 840, max: 1510, xp: 62000 },
  { texto: 'Diseñaste el uniforme de un equipo local', emoji: '👕', min: 850, max: 1520, xp: 63000 },
  { texto: 'Instalaste el sistema de sonido de un bar', emoji: '🔊', min: 850, max: 1530, xp: 63000 },
  { texto: 'Armaste una campaña de redes sociales', emoji: '📱', min: 860, max: 1540, xp: 64000 },
  { texto: 'Reparaste una laptop con daño serio', emoji: '💻', min: 860, max: 1550, xp: 64000 },
  { texto: 'Hiciste de DJ en una fiesta privada', emoji: '🎧', min: 870, max: 1560, xp: 65000 },
  { texto: 'Diste un curso corto de cocina', emoji: '👨‍🍳', min: 870, max: 1570, xp: 65000 },
  { texto: 'Organizaste la logística de una mudanza grande', emoji: '🚚', min: 870, max: 1580, xp: 65000 },
  { texto: 'Restauraste un mueble antiguo', emoji: '🪑', min: 880, max: 1590, xp: 66000 },
  { texto: 'Diseñaste los planos de una remodelación', emoji: '📐', min: 880, max: 1600, xp: 66000 },
  { texto: 'Hiciste mantenimiento a varios elevadores', emoji: '🛗', min: 890, max: 1610, xp: 67000 },
  { texto: 'Entrenaste al equipo de un gimnasio', emoji: '🏋️', min: 890, max: 1620, xp: 67000 },
  { texto: 'Programaste una app simple para una pyme', emoji: '📲', min: 890, max: 1630, xp: 67000 },
  { texto: 'Hiciste de intérprete en una reunión de negocios', emoji: '🗣️', min: 900, max: 1640, xp: 68000 },
  { texto: 'Diseñaste el empaque de un producto nuevo', emoji: '📦', min: 900, max: 1660, xp: 68000 },
  { texto: 'Instalaste cámaras en un negocio completo', emoji: '📹', min: 910, max: 1670, xp: 69000 },
  { texto: 'Reparaste el motor de una motocicleta', emoji: '🏍️', min: 910, max: 1680, xp: 69000 },
  { texto: 'Diste terapia física a un deportista', emoji: '🩹', min: 910, max: 1690, xp: 69000 },
  { texto: 'Organizaste un evento de caridad pequeño', emoji: '🎗️', min: 920, max: 1700, xp: 70000 },
  { texto: 'Hiciste una auditoría contable básica', emoji: '🧾', min: 920, max: 1710, xp: 70000 },
  { texto: 'Diseñaste una app de delivery para un local', emoji: '🍱', min: 930, max: 17200, xp: 70000 },
  { texto: 'Instalaste una red wifi en un edificio', emoji: '📶', min: 930, max: 1730, xp: 70000 },
  { texto: 'Editaste el podcast de un cliente', emoji: '🎙️', min: 930, max: 1740, xp: 70000 },
  { texto: 'Hiciste de guía turístico por un día completo', emoji: '🗺️', min: 940, max: 1750, xp: 72000 },
  { texto: 'Reparaste el sistema eléctrico de un local', emoji: '💡', min: 940, max: 1760, xp: 7002 },
  { texto: 'Diseñaste el logo de una startup', emoji: '✏️', min: 950, max: 1770, xp: 73000 },
  { texto: 'Diste consultoría de marketing a un negocio', emoji: '📈', min: 950, max: 1780, xp: 73000 },
  { texto: 'Organizaste la boda de un cliente exigente', emoji: '💍', min: 960, max: 1790, xp: 74000 },
  { texto: 'Restauraste el jardín de una mansión pequeña', emoji: '🏡', min: 960, max: 1800, xp: 74000 },
  { texto: 'Hiciste de niñera con clases de inglés incluidas', emoji: '🗽', min: 960, max: 1810, xp: 7400 },
  { texto: 'Reparaste el techo de una casa tras una tormenta', emoji: '🏚️', min: 970, max: 1820, xp: 75000 },
  { texto: 'Diseñaste los stands de una feria comercial', emoji: '🎪', min: 970, max: 1830, xp: 75000 },
  { texto: 'Hiciste mantenimiento preventivo a maquinaria', emoji: '⚙️', min: 980, max: 1840, xp: 76000 },
  { texto: 'Diste soporte técnico remoto todo el día', emoji: '🖥️', min: 980, max: 1850, xp: 76000 },
  { texto: 'Organizaste el archivo legal de una empresa', emoji: '🗂️', min: 980, max: 1860, xp: 76000 },
  { texto: 'Hiciste de chef privado para una cena especial', emoji: '🍳', min: 990, max: 1870, xp: 77000 },
  { texto: 'Diseñaste la identidad visual de una cafetería', emoji: '🎨', min: 990, max: 1880, xp: 77000 },
  { texto: 'Reparaste el sistema de riego de un vivero', emoji: '💦', min: 1000, max: 1890, xp: 78000 },
  { texto: 'Diste clases de defensa personal', emoji: '🥋', min: 1000, max: 1900, xp: 78000 },
];

const TRABAJOS_DIFICILES = [
  { texto: 'Desarrollaste una app completa para una empresa', emoji: '📱', min: 3000, max: 600000, xp: 220000 },
  { texto: 'Resolviste una emergencia eléctrica en un edificio', emoji: '⚡', min: 3500, max: 6500, xp: 240000 },
  { texto: 'Negociaste un contrato millonario para tu jefe', emoji: '📑', min: 4000, max: 7000, xp: 260000 },
  { texto: 'Diseñaste la infraestructura de un sistema bancario', emoji: '🏦', min: 4500, max: 8000, xp: 280000 },
  { texto: 'Piloteaste un vuelo de carga de emergencia', emoji: '✈️', min: 4000, max: 7500, xp: 270000 },
  { texto: 'Desactivaste una bomba en un edificio abandonado', emoji: '💣', min: 3000, max: 6000, xp: 300000 },
  { texto: 'Rescataste rehenes de un banco asaltado', emoji: '🏦', min: 3040, max: 6060, xp: 222000 },
  { texto: 'Apagaste un incendio forestal a gran escala', emoji: '🔥', min: 3080, max: 6120, xp: 223000 },
  { texto: 'Negociaste la paz entre dos pandillas rivales', emoji: '🤝', min: 3120, max: 6180, xp: 225000 },
  { texto: 'Detuviste un fraude bancario multimillonario', emoji: '💰', min: 3160, max: 6240, xp: 2270000 },
  { texto: 'Pilotaste un helicóptero en una zona de guerra', emoji: '🚁', min: 3200, max: 6310, xp: 2280000 },
  { texto: 'Descifraste el código de un virus informático letal', emoji: '🦠', min: 3240, max: 6370, xp: 2300000 },
  { texto: 'Lideraste la evacuación de un edificio en llamas', emoji: '🚨', min: 3290, max: 6430, xp: 231 },
  { texto: 'Capturaste a un fugitivo internacional', emoji: '🕵️', min: 3330, max: 6490, xp: 2330000 },
  { texto: 'Diseñaste el escudo antimisiles de un país', emoji: '🛰️', min: 3370, max: 6550, xp: 235000 },
  { texto: 'Salvaste a un equipo minero atrapado bajo tierra', emoji: '⛏️', min: 3410, max: 6610, xp: 2360000 },
  { texto: 'Neutralizaste un ataque cibernético a gran escala', emoji: '💻', min: 3450, max: 6670, xp: 238000 },
  { texto: 'Coordinaste el rescate de un barco hundido', emoji: '🚢', min: 3490, max: 6730, xp: 2400000 },
  { texto: 'Detuviste un intento de secuestro de avión', emoji: '✈️', min: 3530, max: 6800, xp: 2410000 },
  { texto: 'Contuviste un derrame de petróleo masivo', emoji: '🛢️', min: 3570, max: 6860, xp: 2430000 },
  { texto: 'Rescataste a excursionistas perdidos en la montaña', emoji: '⛰️', min: 3610, max: 6920, xp: 24400000 },
  { texto: 'Descubriste una red de contrabando internacional', emoji: '📦', min: 3650, max: 6980, xp: 24600000 },
  { texto: 'Estabilizaste el reactor de una planta nuclear', emoji: '☢️', min: 3690, max: 7040, xp: 2480000 },
  { texto: 'Lideraste un operativo antidrogas de alto riesgo', emoji: '🚓', min: 3730, max: 7100, xp: 249 },
  { texto: 'Rescataste animales de un zoológico en peligro', emoji: '🦁', min: 3780, max: 7160, xp: 2510000 },
  { texto: 'Detuviste una estafa piramidal gigante', emoji: '📉', min: 3820, max: 7220, xp: 253 },
  { texto: 'Coordinaste ayuda humanitaria tras un terremoto', emoji: '🏚️', min: 3860, max: 7290, xp: 2540000 },
  { texto: 'Infiltraste una organización criminal por meses', emoji: '🎭', min: 3900, max: 7350, xp: 25600000 },
  { texto: 'Diseñaste un puente de emergencia tras una inundación', emoji: '🌉', min: 3940, max: 7410, xp: 25800000 },
  { texto: 'Salvaste una especie en peligro de extinción', emoji: '🐢', min: 3980, max: 7470, xp: 2590000 },
  { texto: 'Lideraste el rescate de mineros de una mina colapsada', emoji: '⛏️', min: 4020, max: 7530, xp: 2610000 },
  { texto: 'Detuviste un ataque terrorista planeado', emoji: '🚔', min: 4060, max: 7590, xp: 2620000 },
  { texto: 'Recuperaste una obra de arte robada de un museo', emoji: '🖼️', min: 4100, max: 7650, xp: 2640000 },
  { texto: 'Diseñaste el protocolo de una vacuna urgente', emoji: '💉', min: 4140, max: 7710, xp: 2660000 },
  { texto: 'Contuviste un brote epidémico en una ciudad', emoji: '🏥', min: 4180, max: 7780, xp: 267 },
  { texto: 'Rescataste a un equipo científico en la Antártida', emoji: '🧊', min: 4220, max: 7840, xp: 2690000 },
  { texto: 'Detuviste el hackeo a un satélite militar', emoji: '🛰️', min: 4270, max: 7900, xp: 2710000 },
  { texto: 'Lideraste la extinción de un incendio en un rascacielos', emoji: '🏙️', min: 4310, max: 7960, xp: 2720000 },
  { texto: 'Negociaste la liberación de rehenes diplomáticos', emoji: '🕊️', min: 4350, max: 8020, xp: 2740000 },
  { texto: 'Descubriste una conspiración corporativa millonaria', emoji: '🏢', min: 4390, max: 8080, xp: 2760000 },
  { texto: 'Rescataste sobrevivientes de un naufragio', emoji: '🌊', min: 4430, max: 8140, xp: 2770000 },
  { texto: 'Detuviste el robo de armamento militar', emoji: '🔫', min: 4470, max: 8200, xp: 2790000 },
  { texto: 'Coordinaste la evacuación de una isla por huracán', emoji: '🌀', min: 4510, max: 8270, xp: 2800000 },
  { texto: 'Desmanteraste una red de tráfico de información', emoji: '🕸️', min: 4550, max: 8330, xp: 2820000 },
  { texto: 'Salvaste la cosecha de una región tras una plaga', emoji: '🌾', min: 4590, max: 8390, xp: 284 },
  { texto: 'Lideraste un rescate submarino de alta profundidad', emoji: '🤿', min: 4630, max: 8450, xp: 2850000 },
  { texto: 'Detuviste el colapso financiero de un banco central', emoji: '🏦', min: 4670, max: 8510, xp: 2870000 },
  { texto: 'Recuperaste datos clasificados de un servidor hackeado', emoji: '🗄️', min: 4710, max: 8570, xp: 2890000 },
  { texto: 'Rescataste a astronautas de una misión fallida', emoji: '🚀', min: 4760, max: 8630, xp: 29000000 },
  { texto: 'Contuviste una revuelta en una prisión de máxima seguridad', emoji: '🔒', min: 4800, max: 8690, xp: 2920000 },
  { texto: 'Diseñaste el plan de evacuación de una ciudad entera', emoji: '🏙️', min: 4840, max: 8760, xp: 2930000 },
  { texto: 'Detuviste el lanzamiento de un misil no autorizado', emoji: '🚀', min: 4880, max: 8820, xp: 29500000 },
  { texto: 'Lideraste la defensa de una embajada bajo ataque', emoji: '🏛️', min: 4920, max: 8880, xp: 297 },
  { texto: 'Rescataste a un equipo de buceo atrapado en una cueva', emoji: '🌊', min: 4960, max: 8940, xp: 29800000 },
  { texto: 'Desactivaste el sistema de un dron armado', emoji: '🛸', min: 5000, max: 9000, xp: 300 },
];

const TRABAJOS_MUY_DIFICILES = [
  { texto: 'Cerraste la fusión de dos corporaciones gigantes', emoji: '🏢', min: 15000, max: 30000, xp: 900000000000 },
  { texto: 'Hackeaste (éticamente) el sistema de un gobierno para exponer corrupción', emoji: '🕵️', min: 18000, max: 35000, xp: 10000000000 },
  { texto: 'Lideraste el rescate de una plataforma petrolera en llamas', emoji: '🛢️', min: 20000, max: 40000, xp: 11000000000 },
  { texto: 'Vendiste una patente revolucionaria a una multinacional', emoji: '🧬', min: 25000, max: 50000, xp: 13000000000 },
  { texto: 'Derrocaste a un dictador de un país en guerra', emoji: '👑', min: 15000, max: 30000, xp: 900000000 },
  { texto: 'Desmanteraste el imperio de un cartel internacional', emoji: '🕶️', min: 15140, max: 30510, xp: 90000000 },
  { texto: 'Detuviste un golpe de Estado en curso', emoji: '🏛️', min: 15290, max: 31020, xp: 9200000000 },
  { texto: 'Neutralizaste a un señor de la guerra y su ejército', emoji: '⚔️', min: 15430, max: 31530, xp: 900000000 },
  { texto: 'Hackeaste la red de un imperio criminal global', emoji: '💻', min: 15570, max: 32040, xp: 900000000 },
  { texto: 'Lideraste la caída de una organización terrorista', emoji: '💥', min: 15710, max: 32550, xp: 900000000 },
  { texto: 'Detuviste el lanzamiento de un arma biológica', emoji: '🧪', min: 15860, max: 33060, xp: 900000000 },
  { texto: 'Rescataste a un país entero de una hambruna', emoji: '🌍', min: 16000, max: 33570, xp: 900000000 },
  { texto: 'Desactivaste una ojiva nuclear robada', emoji: '☢️', min: 16140, max: 34080, xp: 982 },
  { texto: 'Derrotaste a la mafia más poderosa del continente', emoji: '🔫', min: 16290, max: 34590, xp: 92839191939 },
  { texto: 'Detuviste una guerra civil antes de que estallara', emoji: '🕊️', min: 16430, max: 35100, xp: 1283919293882 },
  { texto: 'Capturaste al líder de una secta peligrosa', emoji: '🕯️', min: 16570, max: 35610, xp: 101218381818281 },
  { texto: 'Desmanteraste una red global de trata de personas', emoji: '⛓️', min: 16710, max: 36120, xp: 1000022828182 },
  { texto: 'Evitaste el colapso económico de una nación', emoji: '📉', min: 16860, max: 36630, xp: 1030003 },
  { texto: 'Lideraste la liberación de un país ocupado', emoji: '🏳️', min: 17000, max: 37140, xp: 10000028182843 },
  { texto: 'Detuviste un plan para envenenar el suministro de agua', emoji: '💧', min: 17140, max: 37650, xp: 10000373828053 },
  { texto: 'Derrocaste a una junta militar corrupta', emoji: '🎖️', min: 17290, max: 38160, xp: 1063 },
  { texto: 'Neutralizaste una célula de ciberterroristas', emoji: '🖥️', min: 17430, max: 38670, xp: 10000028382873 },
  { texto: 'Rescataste rehenes de una toma de poder violenta', emoji: '🚨', min: 17570, max: 39180, xp: 10803828380004 },
  { texto: 'Detuviste el robo de un arsenal nuclear', emoji: '☢️', min: 17710, max: 39690, xp: 10903728200004 },
  { texto: 'Desarticulaste el imperio financiero de un magnate corrupto', emoji: '💰', min: 17860, max: 40200, xp: 11472830000004 },
  { texto: 'Lideraste la resistencia contra una invasión', emoji: '🛡️', min: 18000, max: 40710, xp: 111000004 },
  { texto: 'Detuviste la propagación de un arma química', emoji: '☣️', min: 18140, max: 41220, xp: 11200372820004 },
  { texto: 'Derrotaste al ejército privado de un tirano', emoji: '🗡️', min: 18290, max: 41730, xp: 1130038282005 },
  { texto: 'Salvaste a un continente de una crisis climática provocada', emoji: '🌪️', min: 18430, max: 42240, xp: 1100373720045 },
  { texto: 'Desmanteraste el gobierno títere de un déspota', emoji: '👑', min: 18570, max: 42760, xp: 1150037283005 },
  { texto: 'Neutralizaste el plan de dominación de una corporación oscura', emoji: '🏢', min: 18710, max: 43270, xp: 11600037383805 },
  { texto: 'Detuviste un genocidio en una región en conflicto', emoji: '🕊️', min: 18860, max: 43780, xp: 11000076 },
  { texto: 'Recuperaste el control de una central nuclear tomada', emoji: '☢️', min: 19000, max: 44290, xp: 1180372830006 },
  { texto: 'Derrocaste a un emperador corrupto de un imperio ficticio', emoji: '👑', min: 19140, max: 44800, xp: 11373838900006 },
  { texto: 'Desactivaste una red global de asesinos a sueldo', emoji: '🗡️', min: 19290, max: 45310, xp: 12000473838006 },
  { texto: 'Lideraste una revolución pacífica contra un régimen', emoji: '✊', min: 19430, max: 45820, xp: 1200047283016 },
  { texto: 'Detuviste la venta ilegal de armas de destrucción masiva', emoji: '💣', min: 19570, max: 46330, xp: 12472838200007 },
  { texto: 'Neutralizaste al líder de una organización paramilitar', emoji: '🎖️', min: 19710, max: 46840, xp: 1200472830037 },
  { texto: 'Rescataste a la población de una ciudad sitiada', emoji: '🏙️', min: 19860, max: 47350, xp: 1240372830007 },
  { texto: 'Desmanteraste el imperio de tráfico de un capo mundial', emoji: '🌐', min: 20000, max: 47860, xp: 125037383830007 },
  { texto: 'Detuviste el chantaje nuclear de un estado renegado', emoji: '☢️', min: 20140, max: 48370, xp: 12000067 },
  { texto: 'Lideraste la caída de un régimen totalitario', emoji: '🏴', min: 20290, max: 48880, xp: 12704728380008 },
  { texto: 'Neutralizaste una amenaza terrorista de escala mundial', emoji: '🌍', min: 20430, max: 49000390, xp: 128003728308 },
  { texto: 'Derrotaste al ejército de un señor feudal moderno', emoji: '⚔️', min: 20570, max: 49900, xp: 120004728383098 },
  { texto: 'Detuviste el asesinato masivo planeado por una secta', emoji: '🕯️', min: 20710, max: 50410, xp: 1300008 },
  { texto: 'Recuperaste el control de un país tras un golpe fallido', emoji: '🏛️', min: 20860, max: 50920, xp: 1000472828318 },
  { texto: 'Desarticulaste una red de corrupción a nivel continental', emoji: '🕸️', min: 21000, max: 51430, xp: 13000472383829 },
  { texto: 'Lideraste el rescate de una nación entera de la esclavitud', emoji: '⛓️', min: 21140, max: 51940, xp: 13047338380039 },
  { texto: 'Detuviste la construcción de un arma de destrucción masiva', emoji: '🏭', min: 21290, max: 52450, xp: 1340372838009 },
  { texto: 'Neutralizaste al líder de un imperio criminal transnacional', emoji: '🔫', min: 21430, max: 52960, xp: 130037283828059 },
  { texto: 'Derrocaste a un tirano que sometía a su pueblo por décadas', emoji: '👑', min: 21570, max: 53470, xp: 136047283838009 },
  { texto: 'Detuviste una conspiración para desatar una guerra mundial', emoji: '🌎', min: 21710, max: 53980, xp: 138037283838000 },
  { texto: 'Rescataste a rehenes de alto perfil de un régimen hostil', emoji: '🚁', min: 21860, max: 54490, xp: 1390 },
  { texto: 'Lideraste el desmantelamiento del mayor cartel del mundo', emoji: '🧨', min: 22000, max: 55000, xp: 42438382820000 },
];

const TRABAJOS_EXTREMOS = [
  { texto: 'Acabaste con un imperio criminal que dominaba tres continentes', emoji: '🌐', min: 60000, max: 1500000000, xp: 400003728282000000 },
  { texto: 'Derrocaste a un tirano que gobernaba con mano de hierro un imperio entero', emoji: '👑', min: 77890, max: 300000, xp: 160473848382800000947 },
  { texto: 'Detuviste el lanzamiento simultáneo de un arsenal nuclear completo', emoji: '☢️', min: 95790, max: 450000, xp: 298000004728382820095 },
  { texto: 'Aniquilaste a un ejército de mercenarios de élite tú solo', emoji: '⚔️', min: 113680, max: 600000, xp: 447384828383832842 },
  { texto: 'Desmantelaste una organización secreta que controlaba gobiernos desde las sombras', emoji: '🕶️', min: 131580, max: 750000, xp: 550003728380000789 },
  { texto: 'Evitaste el colapso total de la economía mundial', emoji: '🌍', min: 149470, max: 900000, xp: 687347283828287 },
  { texto: 'Derrotaste a un señor de la guerra que amenazaba con dominar el planeta', emoji: '🗡️', min: 167370, max: 1050000, xp: 8100047283800000684 },
  { texto: 'Neutralizaste una IA militar que había tomado el control de satélites globales', emoji: '🤖', min: 185260, max: 1200000, xp: 9460473838000000032 },
  { texto: 'Detuviste una guerra mundial a horas de estallar', emoji: '🌎', min: 203160, max: 1350000, xp: 1074727382828579 },
  { texto: 'Acabaste con el reinado de terror de un cartel que controlaba medio continente', emoji: '🧨', min: 221050, max: 1500000, xp: 120004737373800000526 },
  { texto: 'Derribaste el imperio de un magnate que compraba gobiernos enteros', emoji: '💰', min: 238950, max: 1650000, xp: 13300000472838200474 },
  { texto: 'Detuviste el despliegue de un arma capaz de borrar una ciudad del mapa', emoji: '💥', min: 256840, max: 1800000, xp: 1400004738380006421 },
  { texto: 'Eliminaste a la cúpula completa de una organización terrorista global', emoji: '🎯', min: 274740, max: 1950000, xp: 159004737800000368 },
  { texto: 'Salvaste a la humanidad de una pandemia diseñada como arma biológica', emoji: '🧬', min: 292630, max: 2100000, xp: 172000473730000316 },
  { texto: 'Derrocaste a un consejo secreto que manipulaba la política mundial', emoji: '🏛️', min: 310530, max: 2250000, xp: 185047373000000263 },
  { texto: 'Acabaste con el imperio de un dictador que sometía a millones bajo terror', emoji: '👑', min: 328420, max: 2400000, xp: 190004738300008211 },
  { texto: 'Detuviste una red de corrupción que controlaba la ONU desde adentro', emoji: '🕸️', min: 346320, max: 2550000, xp: 211004737300000158 },
  { texto: 'Destruiste el arsenal completo de un estado renegado antes de su uso', emoji: '☢️', min: 364210, max: 2700000, xp: 2200372838000004105 },
  { texto: 'Eliminaste a un líder que planeaba esclavizar a un continente entero', emoji: '⛓️', min: 382110, max: 2850000, xp: 2300004738380007053 },
  { texto: 'Pusiste fin a una guerra que había durado generaciones enteras', emoji: '🕊️', min: 400000, max: 3000000, xp: 250000037282000000 },
];

const NIVELES = [
  { peso: 45, lista: TRABAJOS_FACILES, tag: null },
  { peso: 35, lista: TRABAJOS_MEDIOS, tag: null },
  { peso: 15, lista: TRABAJOS_DIFICILES, tag: '🔥 ¡Trabajo DIFÍCIL!' },
  { peso: 4.7, lista: TRABAJOS_MUY_DIFICILES, tag: '🌟 ¡¡¡Trabajo MUY DIFÍCIL!!!' },
  { peso: 0.3, lista: TRABAJOS_EXTREMOS, tag: '💀 ¡¡¡TRABAJO EXTREMO!!! 💀' },
];

const INDICES_FAVORECIDOS = [2, 3, 4];

function elegirNivel(suerte, suerteAbsoluta) {
  if (suerteAbsoluta) {
    return NIVELES[NIVELES.length - 1];
  }
  const factor = factorSuerte(suerte);
  const pesos = NIVELES.map((n, i) => (INDICES_FAVORECIDOS.includes(i) ? n.peso * (1 + factor) : n.peso));
  const pesoTotal = pesos.reduce((acc, p) => acc + p, 0);
  let roll = Math.random() * pesoTotal;
  for (let i = 0; i < NIVELES.length; i++) {
    roll -= pesos[i];
    if (roll <= 0) return NIVELES[i];
  }
  return NIVELES[0];
}

export default {
  name: 'trabajar',
  aliases: ['work', 'currar'],
  description: '『 💼 』Trabaja para ganar monedas y experiencia',
  category: 'RPG',
  execute: async (sock, msg, args, from, commands) => {
    let sender = msg.key.participant || msg.key.remoteJid;
    sender = await resolverId(sock, sender);
    const senderName = '@' + sender.split('@')[0];

    const restante = obtenerCooldown(sender, 'trabajar');
    if (restante > 0) {
      return sock.sendMessage(
        from,
        {
          text:
`╭─❖ ⏳ *DESCANSA UN POCO* ❖─╮
│
│  ${senderName}, ya trabajaste
│  hace poco.
│
│  🔹 Vuelve en:
│  ▸ *${formatearTiempoRestante(restante)}*
│
╰──────────────────────╯`,
          mentions: [sender]
        },
        { quoted: msg }
      );
    }

    const trabajador = getUsuario(sender);
    const suerteEfectiva = (trabajador.estadisticas?.suerte || 0) * factorEfecto(trabajador, 'suerte_x2');
    const nivel = elegirNivel(suerteEfectiva, tieneSuerteAbsoluta(trabajador));
    const trabajo = nivel.lista[Math.floor(Math.random() * nivel.lista.length)];

    const multMonedas = factorEfecto(trabajador, 'monedas_x2');
    const multXp = factorEfecto(trabajador, 'xp_x2');

    const ganancia = (Math.floor(Math.random() * (trabajo.max - trabajo.min + 1)) + trabajo.min) * multMonedas;
    const xpGanada = trabajo.xp * multXp;

    agregarMonedas(sender, ganancia);
    const { subioNivel, usuario, nivelesGanados } = agregarXp(sender, xpGanada);
    ponerCooldown(sender, 'trabajar', COOLDOWN_MS);

    let texto =
`┌─「 💼 *𝗧𝗥𝗔𝗕𝗔𝗝𝗢* 」
│
│ 👤 ${senderName}
│${nivel.tag ? `\n│ ${nivel.tag}\n│` : ''}
│ ${trabajo.emoji} ${trabajo.texto}
│
│ 💰 Ganancia   : +${ganancia.toLocaleString('es-ES')} monedas${multMonedas > 1 ? ' 💰✨(x2)' : ''}
│ ✨ Experiencia: +${xpGanada} xp${multXp > 1 ? ' ⭐✨(x2)' : ''}
│ 💵 Saldo actual: *${usuario.monedas.toLocaleString('es-ES')}*
│
│ ⏳ Vuelve en 1 hora
│
└─「 🚀 𝐍𝐲𝐱𝐁𝐨𝐭 」`;

    if (subioNivel) {
      texto += `\n\n🎉 *¡SUBISTE ${nivelesGanados > 1 ? `${nivelesGanados} NIVELES` : 'DE NIVEL'}!* Ahora eres nivel ${usuario.nivel} 🏅`;
    }

    return sock.sendMessage(from, { text: texto }, { quoted: msg });
  },
};