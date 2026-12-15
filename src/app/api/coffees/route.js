// Route Handler para listar cafes (GET) y crear uno nuevo (POST)
import { NextResponse } from 'next/server.js';
import { createCoffee, getAllCoffees, validateCoffeeInput } from '../../../lib/coffees.js';

// Devuelve el listado de cafes filtrando por tueste (roast) y texto (q)
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const roast = searchParams.get('roast') || '';
    const q = searchParams.get('q') || '';

    const coffees = await getAllCoffees({ roast, q });
    return NextResponse.json({ coffees }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: 'No se pudo cargar el catálogo de cafés.' },
      { status: 500 }
    );
  }
}

// Valida y guarda un cafe nuevo en el archivo JSON
export async function POST(request) {
  let body;

  // Controla el caso de recibir un cuerpo que no sea JSON valido
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'El cuerpo de la petición debe ser un JSON válido.' },
      { status: 400 }
    );
  }

  const validation = validateCoffeeInput(body);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  try {
    const coffee = await createCoffee(validation.data);
    return NextResponse.json({ coffee }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'No se pudo guardar el café.' },
      { status: 500 }
    );
  }
}
