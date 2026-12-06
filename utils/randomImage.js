import fs from 'fs';
import path from 'path';

const VALID_EXTENSIONS = ['.jpg'];

function obtenerImagenes(carpeta) {
  if (!fs.existsSync(carpeta)) {
    console.error(`[randomImage.js] La carpeta no existe: ${carpeta}`);
    return [];
  }

  const files = fs
    .readdirSync(carpeta)
    .filter((file) => VALID_EXTENSIONS.includes(path.extname(file).toLowerCase()));

  return files.map((file) => path.join(carpeta, file));
}

export function obtenerImagenAleatoriaBuffer(carpeta) {
  const imagenes = obtenerImagenes(carpeta);

  if (imagenes.length === 0) {
    console.warn(`[randomImage.js] No se encontraron imágenes .jpg en ${carpeta}`);
    return null;
  }

  const indiceAleatorio = Math.floor(Math.random() * imagenes.length);
  const rutaElegida = imagenes[indiceAleatorio];

  try {
    return fs.readFileSync(rutaElegida);
  } catch (err) {
    console.error(`[randomImage.js] Error al leer la imagen ${rutaElegida}:`, err);
    return null;
  }
}