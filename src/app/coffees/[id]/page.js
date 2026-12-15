// Pagina de ficha de detalle de un cafe (Server Component con ruta dinamica)
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCoffeeById } from '@/lib/coffees';
import SensoryProfile from '@/components/SensoryProfile';
import CoffeeActions from '@/components/CoffeeActions';
import styles from './page.module.css';

// Fuerza renderizado dinamico para ver cambios de favorito y puntuacion al momento
export const dynamic = 'force-dynamic';

// Genera metadatos dinamicos a partir del cafe consultado
export async function generateMetadata({ params }) {
  const { id } = await params;
  const coffee = await getCoffeeById(id);

  if (!coffee) {
    return {
      title: 'Café no encontrado',
    };
  }

  return {
    title: coffee.name,
    description: coffee.description,
  };
}

export default async function CoffeeDetailPage({ params }) {
  const { id } = await params;
  const coffee = await getCoffeeById(id);

  // Llama a notFound fuera de try/catch cuando el id no existe
  if (!coffee) {
    notFound();
  }

  return (
    <div className={styles.page}>
      <Link href="/" className={styles.backLink}>
        ← Volver al catálogo
      </Link>

      <article className={styles.card}>
        <header className={styles.header}>
          <div className={styles.eyebrowRow}>
            <span className={styles.origin}>{coffee.origin}</span>
            <span className={styles.roastBadge}>Tueste {coffee.roast}</span>
            {coffee.favorite && <span className={styles.favoriteTag}>♥ Favorito</span>}
          </div>

          <h1 className={styles.title}>{coffee.name}</h1>
          <p className={styles.description}>{coffee.description}</p>
        </header>

        <dl className={styles.specs} aria-label="Ficha técnica">
          <div className={styles.specItem}>
            <dt className={styles.specLabel}>Proceso</dt>
            <dd className={styles.specValue}>{coffee.process}</dd>
          </div>
          <div className={styles.specItem}>
            <dt className={styles.specLabel}>Método recomendado</dt>
            <dd className={styles.specValue}>{coffee.method}</dd>
          </div>
          <div className={styles.specItem}>
            <dt className={styles.specLabel}>Tueste</dt>
            <dd className={styles.specValue}>{coffee.roast}</dd>
          </div>
          <div className={styles.specItem}>
            <dt className={styles.specLabel}>Puntuación</dt>
            <dd className={styles.specValue}>★ {coffee.rating} / 5</dd>
          </div>
        </dl>

        <section aria-label="Notas de cata">
          <h2 className={styles.sectionTitle}>Notas de cata</h2>
          <ul className={styles.notes}>
            {coffee.notes.map((note) => (
              <li key={note} className={styles.noteChip}>
                {note}
              </li>
            ))}
          </ul>
        </section>

        <SensoryProfile
          acidity={coffee.acidity}
          body={coffee.body}
          sweetness={coffee.sweetness}
        />

        <CoffeeActions
          coffeeId={coffee.id}
          initialFavorite={coffee.favorite}
          initialRating={coffee.rating}
        />
      </article>
    </div>
  );
}
