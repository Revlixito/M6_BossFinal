// Pagina 404 global cuando se visita una ruta que no existe
import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="state-card">
      <h1 className="state-title">Página no encontrada</h1>
      <p className="state-text">
        La dirección que buscas no existe en BeanLog.
      </p>
      <Link href="/" className="btn btn-primary">
        Volver al catálogo
      </Link>
    </section>
  );
}
