// Pagina 404 especifica cuando el cafe solicitado no existe en el catalogo
import Link from 'next/link';

export default function CoffeeNotFound() {
  return (
    <section className="state-card">
      <h1 className="state-title">Café no encontrado</h1>
      <p className="state-text">
        El café que buscas no existe o fue eliminado del catálogo.
      </p>
      <Link href="/" className="btn btn-primary">
        Volver al catálogo
      </Link>
    </section>
  );
}
