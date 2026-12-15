// Layout raiz de la aplicacion BeanLog (Server Component)
import Link from 'next/link';
import './globals.css';

// Metadatos generales del sitio
export const metadata = {
  title: {
    default: 'BeanLog · Catálogo de cafés de especialidad',
    template: '%s · BeanLog',
  },
  description: 'Catálogo sencillo para registrar, filtrar y valorar cafés de especialidad.',
};

// Envuelve todas las paginas con cabecera, contenedor principal y pie
export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <div className="site-shell">
          <header className="site-header">
            <div className="container header-inner">
              <Link href="/" className="brand">
                <span className="brand-mark" aria-hidden="true">
                  B
                </span>
                <span>BeanLog</span>
              </Link>

              <nav className="nav-links" aria-label="Navegación principal">
                <Link href="/" className="nav-link">
                  Catálogo
                </Link>
                <Link href="/nuevo" className="btn btn-primary">
                  + Añadir café
                </Link>
              </nav>
            </div>
          </header>

          <main className="site-main">
            <div className="container">{children}</div>
          </main>

          <footer className="site-footer">
            <div className="container footer-inner">
              <span>BeanLog · Diario personal de cafés de especialidad</span>
              <span>Next.js App Router</span>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
