'use client';

// Barra de filtros de busqueda y tueste que actualiza los query params de la URL
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './CoffeeFilters.module.css';

const ROAST_OPTIONS = ['Todos', 'Ligero', 'Medio', 'Oscuro'];

export default function CoffeeFilters({ initialRoast = 'Todos', initialQuery = '' }) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [roast, setRoast] = useState(initialRoast || 'Todos');

  // Construye la URL con los filtros activos y navega para filtrar en servidor
  function navigateWithFilters(nextRoast, nextQuery) {
    const params = new URLSearchParams();
    const trimmed = nextQuery.trim();

    if (nextRoast && nextRoast !== 'Todos') {
      params.set('roast', nextRoast);
    }
    if (trimmed) {
      params.set('q', trimmed);
    }

    const search = params.toString();
    router.push(search ? `/?${search}` : '/');
  }

  function handleSubmit(event) {
    event.preventDefault();
    navigateWithFilters(roast, query);
  }

  function handleRoastChange(event) {
    const nextRoast = event.target.value;
    setRoast(nextRoast);
    navigateWithFilters(nextRoast, query);
  }

  function handleReset() {
    setQuery('');
    setRoast('Todos');
    router.push('/');
  }

  const hasFilters = Boolean(query.trim()) || roast !== 'Todos';

  return (
    <form className={styles.bar} onSubmit={handleSubmit} role="search" aria-label="Filtrar cafés">
      <div className={styles.field}>
        <label htmlFor="coffee-search" className={styles.label}>
          Buscar
        </label>
        <input
          id="coffee-search"
          type="search"
          className={styles.input}
          placeholder="Nombre, origen o nota de cata..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      <div className={styles.fieldSelect}>
        <label htmlFor="coffee-roast" className={styles.label}>
          Tueste
        </label>
        <select
          id="coffee-roast"
          className={styles.select}
          value={roast}
          onChange={handleRoastChange}
        >
          {ROAST_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.actions}>
        <button type="submit" className="btn btn-primary">
          Filtrar
        </button>
        {hasFilters && (
          <button type="button" className="btn btn-secondary" onClick={handleReset}>
            Limpiar
          </button>
        )}
      </div>
    </form>
  );
}
