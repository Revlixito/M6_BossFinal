// Capa de datos en servidor para leer y guardar cafes en data/coffees.json
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

// Ruta absoluta al archivo JSON de datos
const DATA_FILE = path.join(process.cwd(), 'data', 'coffees.json');

// Valores permitidos para el tipo de tueste
export const VALID_ROASTS = ['Ligero', 'Medio', 'Oscuro'];

// Normaliza texto quitando tildes y pasando a minusculas para buscar y crear slugs
function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

// Genera un identificador limpio tipo slug a partir del nombre del cafe
function buildSlug(name) {
  const base = normalizeText(name)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || 'cafe';
}

// Lee el listado completo de cafes desde disco
async function readCoffeesFile() {
  const raw = await readFile(DATA_FILE, 'utf-8');
  return JSON.parse(raw);
}

// Guarda el listado completo de cafes en disco con formato legible
async function writeCoffeesFile(coffees) {
  const content = `${JSON.stringify(coffees, null, 2)}\n`;
  await writeFile(DATA_FILE, content, 'utf-8');
}

// Comprueba que un valor sea un numero entero dentro de un rango
function parseIntInRange(value, min, max) {
  const num = Number(value);
  if (!Number.isInteger(num) || num < min || num > max) {
    return null;
  }
  return num;
}

// Valida los datos recibidos al crear un cafe nuevo
export function validateCoffeeInput(body) {
  if (!body || typeof body !== 'object') {
    return { ok: false, data: null, error: 'Los datos del café son obligatorios.' };
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const origin = typeof body.origin === 'string' ? body.origin.trim() : '';
  const roast = typeof body.roast === 'string' ? body.roast.trim() : '';
  const process = typeof body.process === 'string' ? body.process.trim() : '';
  const method = typeof body.method === 'string' ? body.method.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';

  if (name.length < 2) {
    return { ok: false, data: null, error: 'El nombre debe tener al menos 2 caracteres.' };
  }
  if (origin.length < 2) {
    return { ok: false, data: null, error: 'El origen es obligatorio.' };
  }
  if (!VALID_ROASTS.includes(roast)) {
    return { ok: false, data: null, error: 'El tueste debe ser Ligero, Medio u Oscuro.' };
  }
  if (process.length < 2) {
    return { ok: false, data: null, error: 'El proceso es obligatorio.' };
  }
  if (method.length < 2) {
    return { ok: false, data: null, error: 'El método recomendado es obligatorio.' };
  }

  // Acepta notas como array o como texto separado por comas
  let notes = [];
  if (Array.isArray(body.notes)) {
    notes = body.notes.map((item) => String(item).trim()).filter(Boolean);
  } else if (typeof body.notes === 'string') {
    notes = body.notes
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  if (notes.length === 0) {
    return { ok: false, data: null, error: 'Añade al menos una nota de cata.' };
  }

  const rating = parseIntInRange(body.rating, 1, 5);
  const acidity = parseIntInRange(body.acidity, 1, 5);
  const bodyScore = parseIntInRange(body.body, 1, 5);
  const sweetness = parseIntInRange(body.sweetness, 1, 5);

  if (rating === null) {
    return { ok: false, data: null, error: 'La puntuación debe ser un entero entre 1 y 5.' };
  }
  if (acidity === null || bodyScore === null || sweetness === null) {
    return {
      ok: false,
      data: null,
      error: 'Acidez, cuerpo y dulzor deben ser enteros entre 1 y 5.',
    };
  }
  if (description.length < 5) {
    return { ok: false, data: null, error: 'La descripción debe tener al menos 5 caracteres.' };
  }

  const favorite = Boolean(body.favorite);

  return {
    ok: true,
    error: null,
    data: {
      name,
      origin,
      roast,
      process,
      method,
      notes: notes.slice(0, 5),
      rating,
      favorite,
      acidity,
      body: bodyScore,
      sweetness,
      description,
    },
  };
}

// Devuelve todos los cafes aplicando filtros opcionales de tueste y busqueda
export async function getAllCoffees({ roast, q } = {}) {
  const coffees = await readCoffeesFile();
  const cleanRoast = typeof roast === 'string' ? roast.trim() : '';
  const cleanQuery = normalizeText(q);

  return coffees.filter((coffee) => {
    if (cleanRoast && cleanRoast !== 'Todos' && coffee.roast !== cleanRoast) {
      return false;
    }

    if (cleanQuery) {
      const searchable = normalizeText(
        [
          coffee.name,
          coffee.origin,
          coffee.process,
          coffee.method,
          coffee.description,
          ...(coffee.notes || []),
        ].join(' ')
      );
      if (!searchable.includes(cleanQuery)) {
        return false;
      }
    }

    return true;
  });
}

// Busca un cafe por su id o devuelve null si no existe
export async function getCoffeeById(id) {
  const coffees = await readCoffeesFile();
  return coffees.find((coffee) => coffee.id === id) || null;
}

// Crea un cafe nuevo generando un id tipo slug unico
export async function createCoffee(input) {
  const coffees = await readCoffeesFile();
  const baseSlug = buildSlug(input.name);
  let id = baseSlug;
  let counter = 2;

  while (coffees.some((coffee) => coffee.id === id)) {
    id = `${baseSlug}-${counter}`;
    counter += 1;
  }

  const newCoffee = {
    id,
    ...input,
  };

  coffees.unshift(newCoffee);
  await writeCoffeesFile(coffees);
  return newCoffee;
}

// Actualiza los campos permitidos de un cafe existente (favorite, rating, description)
export async function updateCoffee(id, changes) {
  const coffees = await readCoffeesFile();
  const index = coffees.findIndex((coffee) => coffee.id === id);

  if (index === -1) {
    return null;
  }

  const current = coffees[index];
  const updated = { ...current };

  if (typeof changes.favorite === 'boolean') {
    updated.favorite = changes.favorite;
  }
  if (typeof changes.rating === 'number') {
    updated.rating = changes.rating;
  }
  if (typeof changes.description === 'string') {
    updated.description = changes.description.trim();
  }

  coffees[index] = updated;
  await writeCoffeesFile(coffees);
  return updated;
}

// Elimina un cafe por id y devuelve true si existia o false si no
export async function deleteCoffee(id) {
  const coffees = await readCoffeesFile();
  const nextCoffees = coffees.filter((coffee) => coffee.id !== id);

  if (nextCoffees.length === coffees.length) {
    return false;
  }

  await writeCoffeesFile(nextCoffees);
  return true;
}
