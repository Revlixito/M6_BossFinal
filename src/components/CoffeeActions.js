'use client';

// Acciones interactivas en la ficha de un cafe: favorito, puntuacion y borrado
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './CoffeeActions.module.css';

export default function CoffeeActions({ coffeeId, initialFavorite, initialRating }) {
  const router = useRouter();
  const [favorite, setFavorite] = useState(initialFavorite);
  const [rating, setRating] = useState(initialRating);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  // Envia una actualizacion parcial (PATCH) para favorito o puntuacion
  async function sendPatch(payload, successMessage) {
    setEnviando(true);
    setError('');
    setStatus('');

    try {
      const res = await fetch(`/api/coffees/${coffeeId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'No se pudo guardar el cambio.');
        return;
      }

      if (typeof data.coffee?.favorite === 'boolean') {
        setFavorite(data.coffee.favorite);
      }
      if (typeof data.coffee?.rating === 'number') {
        setRating(data.coffee.rating);
      }

      setStatus(successMessage);
      router.refresh();
    } catch {
      setError('Error de conexión al actualizar el café.');
    } finally {
      setEnviando(false);
    }
  }

  function handleToggleFavorite() {
    const nextFavorite = !favorite;
    const message = nextFavorite
      ? 'Café añadido a favoritos.'
      : 'Café quitado de favoritos.';
    sendPatch({ favorite: nextFavorite }, message);
  }

  function handleRatingChange(event) {
    const nextRating = Number(event.target.value);
    sendPatch({ rating: nextRating }, `Puntuación actualizada a ${nextRating}/5.`);
  }

  // Elimina el cafe previa confirmacion sencilla del usuario
  async function handleDelete() {
    const confirmed = window.confirm('¿Seguro que quieres eliminar este café del catálogo?');
    if (!confirmed) return;

    setEnviando(true);
    setError('');
    setStatus('');

    try {
      const res = await fetch(`/api/coffees/${coffeeId}`, {
        method: 'DELETE',
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'No se pudo eliminar el café.');
        setEnviando(false);
        return;
      }

      router.push('/');
      router.refresh();
    } catch {
      setError('Error de conexión al eliminar el café.');
      setEnviando(false);
    }
  }

  return (
    <section className={styles.panel} aria-label="Acciones del café">
      <h2 className={styles.heading}>Gestionar café</h2>

      <div className={styles.controls}>
        <button
          type="button"
          className={`btn ${favorite ? 'btn-primary' : 'btn-secondary'}`}
          onClick={handleToggleFavorite}
          disabled={enviando}
          aria-pressed={favorite}
        >
          {favorite ? '♥ En favoritos' : '♡ Marcar favorito'}
        </button>

        <div className={styles.ratingBox}>
          <label htmlFor="coffee-rating-select" className={styles.label}>
            Puntuación
          </label>
          <select
            id="coffee-rating-select"
            className={styles.select}
            value={rating}
            onChange={handleRatingChange}
            disabled={enviando}
          >
            {[5, 4, 3, 2, 1].map((value) => (
              <option key={value} value={value}>
                ★ {value} / 5
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="btn btn-danger"
          onClick={handleDelete}
          disabled={enviando}
        >
          Eliminar café
        </button>
      </div>

      {error && (
        <p className="feedback-error" role="alert">
          {error}
        </p>
      )}

      {status && (
        <p className="feedback-status" role="status">
          {status}
        </p>
      )}
    </section>
  );
}
