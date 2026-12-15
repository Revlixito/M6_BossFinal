'use client';

// Limite de error de la aplicacion con boton para reintentar
export default function ErrorPage({ error, retry, reset }) {
  return (
    <section className="state-card" role="alert">
      <h1 className="state-title">Ha ocurrido un problema</h1>
      <p className="state-text">
        {error?.message || 'No se ha podido mostrar esta vista en este momento.'}
      </p>
      <button
        type="button"
        className="btn btn-primary"
        onClick={() => (retry ? retry() : reset())}
      >
        Reintentar
      </button>
    </section>
  );
}
