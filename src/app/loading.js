// Estado de carga global mientras se resuelve una ruta del servidor
export default function Loading() {
  return (
    <section className="state-card" aria-live="polite" aria-busy="true">
      <h1 className="state-title">Preparando tu café...</h1>
      <p className="state-text">Cargando el catálogo de BeanLog.</p>
    </section>
  );
}
