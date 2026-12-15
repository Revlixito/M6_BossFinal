// Pagina principal del catalogo de cafes (Server Component con renderizado dinamico)
import Link from 'next/link';
import { getAllCoffees } from '@/lib/coffees';
import CoffeeFilters from '@/components/CoffeeFilters';
import CoffeeCard from '@/components/CoffeeCard';
import styles from './page.module.css';

// Fuerza renderizado dinamico para reflejar altas, ediciones y borrados al instante
export const dynamic = 'force-dynamic';

export default async function HomePage({ searchParams }) {
  const query = await searchParams;
  const roast = typeof query?.roast === 'string' ? query.roast : 'Todos';
  const q = typeof query?.q === 'string' ? query.q : '';

  // Carga el catalogo completo para las estadisticas y el listado filtrado para la cuadricula
  const [allCoffees, coffees] = await Promise.all([
    getAllCoffees(),
    getAllCoffees({ roast, q }),
  ]);

  const totalCount = allCoffees.length;
  const favoritesCount = allCoffees.filter((item) => item.favorite).length;
  const averageRating =
    totalCount > 0
      ? (allCoffees.reduce((acc, item) => acc + item.rating, 0) / totalCount).toFixed(1)
      : '0.0';

  const hasFilters = Boolean(q.trim()) || (roast && roast !== 'Todos');

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroText}>
          <h1 className={styles.title}>Catálogo de cafés de especialidad</h1>
          <p className={styles.subtitle}>
            Registra tus orígenes favoritos, consulta sus notas de cata y guarda tu valoración.
          </p>
        </div>

        <div className={styles.stats} aria-label="Resumen del catálogo">
          <div className={styles.statCard}>
            <span className={styles.statValue}>{totalCount}</span>
            <span className={styles.statLabel}>Cafés</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statValue}>{favoritesCount}</span>
            <span className={styles.statLabel}>Favoritos</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statValue}>★ {averageRating}</span>
            <span className={styles.statLabel}>Nota media</span>
          </div>
        </div>
      </section>

      <CoffeeFilters key={`${roast}-${q}`} initialRoast={roast} initialQuery={q} />

      <section aria-label="Listado de cafés">
        {hasFilters && (
          <p className={styles.resultInfo}>
            Mostrando {coffees.length} resultado{coffees.length === 1 ? '' : 's'}
            {roast !== 'Todos' ? ` · Tueste ${roast}` : ''}
            {q.trim() ? ` · Búsqueda "${q.trim()}"` : ''}
          </p>
        )}

        {coffees.length > 0 ? (
          <div className={styles.grid}>
            {coffees.map((coffee) => (
              <CoffeeCard key={coffee.id} coffee={coffee} />
            ))}
          </div>
        ) : (
          <div className={styles.empty}>
            <h2 className={styles.emptyTitle}>No hay cafés que coincidan</h2>
            <p className={styles.emptyText}>
              Prueba con otro término de búsqueda o limpia los filtros activos.
            </p>
            <Link href="/" className="btn btn-secondary">
              Ver todo el catálogo
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
