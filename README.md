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
    └── lib/
        └── coffees.js             # Capa de datos en servidor (fs/promises + validación)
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

# Compilar para producción
npm run build
```

## Uso de IA

- **Herramienta utilizada:** Antigravity (asistente de programación con IA).
- **Qué partes se hicieron con apoyo de IA:** Brainstorming inicial de la idea, generación del esqueleto base en Next.js 16, escritura inicial de los Route Handlers (`src/app/api/coffees/`), páginas del App Router, componentes (`src/components/`), estilos con CSS Modules y redacción base de la documentación.
- **Prompts reales relevantes usados durante el desarrollo:**
  1. *"Tengo que hacer una web con Next.js 16 con App Router y que combine Server Components, una ruta dinámica y un Route Handler propio, es decir, mi propia mini API. Hazme un brainstorming de proyectos que no sean muy difíciles, que yo pueda defender cómodamente."*
  2. *"Quiero que el proyecto esté en la raíz del repo y no quiero Tailwind ni TypeScript, quiero hacerlo con JS, JSX y CSS normal. Empieza a construir el proyecto muy simple, comenta el código de manera simple y revisa los apuntes de la asignatura para que siga lo que hemos visto en clase."*
- **Cómo se verificó lo generado:**
  - Ejecución de `npm run lint` y `npm run build` comprobando 0 errores y 0 warnings.
  - Pruebas manuales en local (`npm run dev` en `http://localhost:3000`): navegación al catálogo, filtrado por texto y tueste, acceso a fichas dinámicas (`/coffees/[id]`), comprobación de `not-found.js` con IDs inexistentes, creación de un café nuevo desde `/nuevo`, cambio de puntuación/favorito (`PATCH`) y verificación de que los cambios se mantienen en `data/coffees.json` al reiniciar el servidor.
  - Revisión de la frontera Server/Client (`'use client'` únicamente en los 4 componentes interactivos) y de las convenciones de Next.js 16 (`await params` y `await searchParams`).
- **Qué se decidió y ajustó manualmente:** Selección de la temática y alcance mínimo, decisión de trabajar en JavaScript puro y CSS Modules (descartando TypeScript y Tailwind), ajuste de los comandos de `create-next-app` para evitar errores de flags y de carpeta, eliminación de la suite de tests añadida inicialmente para mantener el proyecto fiel al temario de clase, y revisión final del código y del README.

## Autopsia

Las dos decisiones más discutibles del proyecto son:

1. **Guardar los datos en un archivo JSON local (`data/coffees.json`) con `fs/promises`:**
   - **Por qué es discutible:** Escribir directamente en un archivo JSON no maneja bien escrituras concurrentes simultáneas (dos peticiones `PATCH`/`POST` a la vez podrían pisarse) y no funcionaría en un despliegue *serverless* con disco de solo lectura (como Vercel).
   - **Alternativa descartada:** Montar una base de datos real (SQLite/PostgreSQL con un ORM) añadía configuración y dependencias fuera del alcance de esta práctica; por otro lado, usar solo un array en memoria (`globalThis`) hacía que todos los cambios se perdieran al reiniciar el servidor. El archivo JSON fue el punto medio más sencillo y fácil de inspeccionar en local.

2. **Filtrar el catálogo en el servidor mediante `searchParams` y `export const dynamic = 'force-dynamic'`:**
   - **Por qué es discutible:** Con un catálogo pequeño (6 cafés), lanzar una navegación/petición al servidor cada vez que el usuario filtra y desactivar la generación estática de `/` introduce un pequeño coste de red innecesario frente a filtrar un array en el navegador.
   - **Alternativa descartada:** Enviar toda la lista a un Client Component y filtrar con `useState` + `.filter()` en el cliente. Se descartó para mantener `CoffeeCard` como Server Component puro, practicar el uso de `await searchParams` en Next.js 16 y conseguir que cualquier búsqueda o filtro quede reflejado en la URL (`/?roast=Ligero&q=etiopia`).

