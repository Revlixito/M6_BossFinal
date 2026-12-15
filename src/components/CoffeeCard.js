// Tarjeta visual de un cafe en la cuadricula del catalogo (Server Component)
import Link from 'next/link';
import styles from './CoffeeCard.module.css';

// Devuelve la clase de color segun el nivel de tueste
function getRoastClass(roast) {
  if (roast === 'Ligero') return styles.roastLight;
  if (roast === 'Oscuro') return styles.roastDark;
  return styles.roastMedium;
}

export default function CoffeeCard({ coffee }) {
  return (
    <article className={styles.card}>
      <div className={styles.topRow}>
        <span className={styles.origin}>{coffee.origin}</span>
        <span className={`${styles.roastBadge} ${getRoastClass(coffee.roast)}`}>
          {coffee.roast}
        </span>
      </div>

      <h2 className={styles.title}>
        <Link href={`/coffees/${coffee.id}`} className={styles.titleLink}>
          {coffee.name}
        </Link>
      </h2>

      <p className={styles.description}>{coffee.description}</p>

      <ul className={styles.notes} aria-label="Notas de cata">
        {coffee.notes.map((note) => (
          <li key={note} className={styles.noteChip}>
            {note}
          </li>
        ))}
      </ul>

      <div className={styles.footer}>
        <div className={styles.meta}>
          <span className={styles.rating} aria-label={`Puntuación ${coffee.rating} de 5`}>
            ★ {coffee.rating}/5
          </span>
          {coffee.favorite && (
            <span className={styles.favoriteBadge} aria-label="Café favorito">
              ♥ Favorito
            </span>
          )}
        </div>

        <Link href={`/coffees/${coffee.id}`} className={styles.detailLink}>
          Ver ficha →
        </Link>
      </div>
    </article>
  );
}
