// Route Handler para consultar (GET), actualizar (PATCH) y borrar (DELETE) un cafe por id
import { NextResponse } from 'next/server.js';
import { deleteCoffee, getCoffeeById, updateCoffee } from '../../../../lib/coffees.js';

// Obtiene un cafe concreto por su id
export async function GET(_request, { params }) {
  const { id } = await params;

  try {
    const coffee = await getCoffeeById(id);
    if (!coffee) {
      return NextResponse.json({ error: 'Café no encontrado.' }, { status: 404 });
    }
    return NextResponse.json({ coffee }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: 'No se pudo cargar el café.' },
      { status: 500 }
    );
  }
}

// Actualiza favorito, puntuacion o descripcion de un cafe existente
export async function PATCH(request, { params }) {
  const { id } = await params;
  let body;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'El cuerpo de la petición debe ser un JSON válido.' },
      { status: 400 }
    );
  }

  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: 'Datos de actualización inválidos.' }, { status: 400 });
  }

  const changes = {};

  if ('favorite' in body) {
    if (typeof body.favorite !== 'boolean') {
      return NextResponse.json(
        { error: 'El campo favorito debe ser booleano.' },
        { status: 400 }
      );
    }
    changes.favorite = body.favorite;
  }

  if ('rating' in body) {
    const rating = Number(body.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'La puntuación debe ser un entero entre 1 y 5.' },
        { status: 400 }
      );
    }
    changes.rating = rating;
  }

  if ('description' in body) {
    if (typeof body.description !== 'string' || body.description.trim().length < 5) {
      return NextResponse.json(
        { error: 'La descripción debe tener al menos 5 caracteres.' },
        { status: 400 }
      );
    }
    changes.description = body.description.trim();
  }

  if (Object.keys(changes).length === 0) {
    return NextResponse.json(
      { error: 'Debes enviar al menos un campo válido para actualizar.' },
      { status: 400 }
    );
  }

  try {
    const coffee = await updateCoffee(id, changes);
    if (!coffee) {
      return NextResponse.json({ error: 'Café no encontrado.' }, { status: 404 });
    }
    return NextResponse.json({ coffee }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: 'No se pudo actualizar el café.' },
      { status: 500 }
    );
  }
}

// Elimina un cafe existente del catalogo
export async function DELETE(_request, { params }) {
  const { id } = await params;

  try {
    const removed = await deleteCoffee(id);
    if (!removed) {
      return NextResponse.json({ error: 'Café no encontrado.' }, { status: 404 });
    }
    return NextResponse.json({ deleted: id }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: 'No se pudo eliminar el café.' },
      { status: 500 }
    );
  }
}
