# BeanLog · Catálogo de cafés de especialidad

**BeanLog** es una aplicación web full-stack construida con **Next.js 16 (App Router)**, **JavaScript puro** y **CSS + CSS Modules** para registrar, filtrar, valorar y consultar cafés de especialidad con su perfil sensorial.

## Estructura de carpetas

```text
M6_BossFinal/
├── data/
│   └── coffees.json               # Persistencia local en formato JSON
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── coffees/
│   │   │       ├── route.js       # GET (listar/filtrar) y POST (crear)
│   │   │       └── [id]/
│   │   │           └── route.js   # GET (detalle), PATCH (editar) y DELETE (borrar)
│   │   ├── coffees/
│   │   │   └── [id]/
│   │   │       ├── not-found.js   # 404 específico cuando un café no existe
│   │   │       ├── page.js        # Ficha técnica dinámica + generateMetadata
│   │   │       └── page.module.css
│   │   ├── nuevo/
│   │   │   ├── page.js            # Página de alta de un nuevo café
│   │   │   └── page.module.css
│   │   ├── error.js               # Límite de error cliente con reintento
│   │   ├── globals.css            # Paleta cálida y estilos base
│   │   ├── layout.js              # Layout raíz en español (cabecera y pie)
│   │   ├── loading.js             # Estado de carga
│   │   ├── not-found.js           # 404 global
│   │   ├── page.js                # Catálogo principal con estadísticas y filtros
│   │   └── page.module.css
│   ├── components/
│   │   ├── CoffeeActions.js       # Client: favorito, puntuación y borrado
│   │   ├── CoffeeCard.js          # Server: tarjeta de café
│   │   ├── CoffeeFilters.js       # Client: buscador y selector de tueste
│   │   ├── CoffeeForm.js          # Client: formulario accesible de creación
│   │   └── SensoryProfile.js      # Server: barras de Acidez, Cuerpo y Dulzor
│   └── lib/
│       └── coffees.js             # Capa de datos en servidor (fs/promises + validación)
└── tests/
    └── coffees.test.mjs           # Tests automáticos con node:test
```

## Frontera Server vs Client Components

- **Server Components (por defecto)**:
  - `layout.js`, `page.js`, `coffees/[id]/page.js`, `nuevo/page.js`, `loading.js`, `not-found.js`, `coffees/[id]/not-found.js`.
  - `CoffeeCard.js` y `SensoryProfile.js`.
  - Leen directamente desde `src/lib/coffees.js` en el servidor, sin enviar lógica de datos al navegador. Las páginas mutables usan `export const dynamic = 'force-dynamic'`.
- **Client Components (`'use client'`)**:
  - `CoffeeFilters.js`: gestiona la barra de búsqueda y el selector de tueste, navegando con `router.push(...)` para que el servidor filtre por `searchParams`.
  - `CoffeeActions.js`: ejecuta `PATCH` (favorito y puntuación) y `DELETE` (con confirmación) y refresca con `router.refresh()`.
  - `CoffeeForm.js`: formulario controlado y accesible para crear cafés vía `POST /api/coffees`.
  - `error.js`: límite de error interactivo con botón de reintento (`retry ? retry() : reset()`).

## Endpoints de la API

| Método | Ruta | Descripción | Códigos HTTP |
| --- | --- | --- | --- |
| `GET` | `/api/coffees` | Lista cafés (admite `?roast=` y `?q=`) | `200`, `500` |
| `POST` | `/api/coffees` | Valida y crea un nuevo café | `201`, `400`, `500` |
| `GET` | `/api/coffees/[id]` | Obtiene un café por su `id` | `200`, `404`, `500` |
| `PATCH` | `/api/coffees/[id]` | Actualiza `favorite`, `rating` o `description` | `200`, `400`, `404`, `500` |
| `DELETE` | `/api/coffees/[id]` | Elimina un café por su `id` | `200`, `404`, `500` |

## Comandos

```bash
# Instalar dependencias
npm install

# Ejecutar en desarrollo
npm run dev

# Comprobar reglas de ESLint
npm run lint

# Ejecutar tests automáticos de la API y validación
npm test

# Compilar para producción
npm run build
```

## Declaración de uso de IA

Este proyecto se ha desarrollado con apoyo de herramientas de asistencia por IA para acelerar la escritura de la estructura inicial, componentes, estilos CSS Modules, pruebas automáticas con `node:test` y documentación. Todo el código ha sido revisado, simplificado y verificado mediante `npm run lint`, `npm test` y `npm run build` asegurando su alineación con Next.js 16 (App Router) y JavaScript puro sin dependencias externas adicionales.
