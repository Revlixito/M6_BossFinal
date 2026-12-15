// Tests automaticos de validacion y flujo completo de los Route Handlers de BeanLog
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { validateCoffeeInput } from '../src/lib/coffees.js';
import { GET as getCoffees, POST as postCoffee } from '../src/app/api/coffees/route.js';
import {
  GET as getCoffeeByIdRoute,
  PATCH as patchCoffeeRoute,
  DELETE as deleteCoffeeRoute,
} from '../src/app/api/coffees/[id]/route.js';

const DATA_FILE = path.join(process.cwd(), 'data', 'coffees.json');
let originalData = '';

// Crea una Request JSON para probar los Route Handlers directamente
function makeJsonRequest(url, method, body) {
  return new Request(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

describe('BeanLog - validacion y API de cafes', () => {
  before(async () => {
    originalData = await readFile(DATA_FILE, 'utf-8');
  });

  after(async () => {
    // Restaura data/coffees.json para dejar el repositorio limpio tras los tests
    await writeFile(DATA_FILE, originalData, 'utf-8');
  });

  it('validateCoffeeInput acepta datos validos y rechaza datos incompletos', () => {
    const valid = validateCoffeeInput({
      name: 'Peru Cajamarca',
      origin: 'Cajamarca, Peru',
      roast: 'Medio',
      process: 'Lavado',
      method: 'V60',
      notes: ['Cacao', 'Mandarina'],
      rating: 4,
      acidity: 4,
      body: 3,
      sweetness: 4,
      description: 'Taza limpia y equilibrada con notas dulces.',
      favorite: false,
    });
    assert.equal(valid.ok, true);
    assert.equal(valid.data.name, 'Peru Cajamarca');

    const invalid = validateCoffeeInput({
      name: 'A',
      roast: 'MuyOscuro',
      rating: 9,
    });
    assert.equal(invalid.ok, false);
    assert.ok(invalid.error);
  });

  it('GET /api/coffees devuelve el catalogo y aplica filtros roast y q', async () => {
    const resAll = await getCoffees(new Request('http://localhost:3000/api/coffees'));
    assert.equal(resAll.status, 200);
    const dataAll = await resAll.json();
    assert.equal(dataAll.coffees.length, 6);

    const resFiltered = await getCoffees(
      new Request('http://localhost:3000/api/coffees?roast=Ligero&q=etiopia')
    );
    assert.equal(resFiltered.status, 200);
    const dataFiltered = await resFiltered.json();
    assert.equal(dataFiltered.coffees.length, 1);
    assert.equal(dataFiltered.coffees[0].id, 'etiopia-yirgacheffe');
  });

  it('POST /api/coffees devuelve 400 con JSON invalido o datos erroneos y 201 al crear', async () => {
    const badJsonReq = new Request('http://localhost:3000/api/coffees', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{json roto',
    });
    const badJsonRes = await postCoffee(badJsonReq);
    assert.equal(badJsonRes.status, 400);

    const badDataRes = await postCoffee(
      makeJsonRequest('http://localhost:3000/api/coffees', 'POST', { name: '' })
    );
    assert.equal(badDataRes.status, 400);

    const createRes = await postCoffee(
      makeJsonRequest('http://localhost:3000/api/coffees', 'POST', {
        name: 'Ruanda Nyamasheke',
        origin: 'Nyamasheke, Ruanda',
        roast: 'Ligero',
        process: 'Lavado',
        method: 'V60',
        notes: ['Té negro', 'Ciruela', 'Miel'],
        rating: 5,
        acidity: 4,
        body: 3,
        sweetness: 5,
        description: 'Perfil sedoso y aromático con final dulce prolongado.',
        favorite: false,
      })
    );
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    assert.equal(created.coffee.id, 'ruanda-nyamasheke');
  });

  it('GET, PATCH y DELETE en /api/coffees/[id] manejan 200, 400 y 404', async () => {
    // Consulta existente (200) e inexistente (404)
    const getOk = await getCoffeeByIdRoute(new Request('http://localhost:3000/api/coffees/ruanda-nyamasheke'), {
      params: Promise.resolve({ id: 'ruanda-nyamasheke' }),
    });
    assert.equal(getOk.status, 200);

    const getMissing = await getCoffeeByIdRoute(new Request('http://localhost:3000/api/coffees/no-existe'), {
      params: Promise.resolve({ id: 'no-existe' }),
    });
    assert.equal(getMissing.status, 404);

    // PATCH valido (200) e invalido (400)
    const patchBad = await patchCoffeeRoute(
      makeJsonRequest('http://localhost:3000/api/coffees/ruanda-nyamasheke', 'PATCH', {
        rating: 10,
      }),
      { params: Promise.resolve({ id: 'ruanda-nyamasheke' }) }
    );
    assert.equal(patchBad.status, 400);

    const patchOk = await patchCoffeeRoute(
      makeJsonRequest('http://localhost:3000/api/coffees/ruanda-nyamasheke', 'PATCH', {
        favorite: true,
        rating: 4,
      }),
      { params: Promise.resolve({ id: 'ruanda-nyamasheke' }) }
    );
    assert.equal(patchOk.status, 200);
    const patched = await patchOk.json();
    assert.equal(patched.coffee.favorite, true);
    assert.equal(patched.coffee.rating, 4);

    // DELETE existente (200) e inexistente (404)
    const deleteOk = await deleteCoffeeRoute(
      new Request('http://localhost:3000/api/coffees/ruanda-nyamasheke', { method: 'DELETE' }),
      { params: Promise.resolve({ id: 'ruanda-nyamasheke' }) }
    );
    assert.equal(deleteOk.status, 200);
    const deleted = await deleteOk.json();
    assert.equal(deleted.deleted, 'ruanda-nyamasheke');

    const deleteMissing = await deleteCoffeeRoute(
      new Request('http://localhost:3000/api/coffees/no-existe', { method: 'DELETE' }),
      { params: Promise.resolve({ id: 'no-existe' }) }
    );
    assert.equal(deleteMissing.status, 404);
  });
});
