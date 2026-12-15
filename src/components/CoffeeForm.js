'use client';

// Formulario controlado y accesible para registrar un nuevo cafe via POST /api/coffees
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from './CoffeeForm.module.css';

const INITIAL_FORM = {
  name: '',
  origin: '',
  roast: 'Medio',
  process: 'Lavado',
  method: 'V60',
  notes: '',
  rating: '4',
  acidity: '3',
  body: '3',
  sweetness: '4',
  description: '',
  favorite: false,
};

export default function CoffeeForm() {
  const router = useRouter();
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [enviando, setEnviando] = useState(false);

  // Actualiza cualquier campo del formulario y limpia su error si existia
  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  }

  // Validacion basica en cliente para dar feedback inmediato y accesible
  function validateClient() {
    const errors = {};
    if (form.name.trim().length < 2) {
      errors.name = 'Escribe un nombre de al menos 2 caracteres.';
    }
    if (form.origin.trim().length < 2) {
      errors.origin = 'Indica el origen del café.';
    }
    if (form.process.trim().length < 2) {
      errors.process = 'Indica el proceso (ej. Lavado, Natural, Honey).';
    }
    if (form.method.trim().length < 2) {
      errors.method = 'Indica un método recomendado.';
    }
    const parsedNotes = form.notes
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    if (parsedNotes.length === 0) {
      errors.notes = 'Añade al menos una nota de cata separada por comas.';
    }
    if (form.description.trim().length < 5) {
      errors.description = 'Escribe una descripción breve de al menos 5 caracteres.';
    }
    return errors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setStatus('');

    const errors = validateClient();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setError('Revisa los campos marcados antes de guardar.');
      return;
    }

    setEnviando(true);

    try {
      const payload = {
        name: form.name.trim(),
        origin: form.origin.trim(),
        roast: form.roast,
        process: form.process.trim(),
        method: form.method.trim(),
        notes: form.notes
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        rating: Number(form.rating),
        acidity: Number(form.acidity),
        body: Number(form.body),
        sweetness: Number(form.sweetness),
        description: form.description.trim(),
        favorite: form.favorite,
      };

      const res = await fetch('/api/coffees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'No se pudo guardar el café.');
        setEnviando(false);
        return;
      }

      setStatus('Café guardado correctamente. Abriendo ficha...');
      router.push(`/coffees/${data.coffee.id}`);
      router.refresh();
    } catch {
      setError('Error de conexión al guardar el café.');
      setEnviando(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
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

      <div className={styles.grid}>
        <div className={styles.field}>
          <label htmlFor="name" className={styles.label}>
            Nombre del café *
          </label>
          <input
            id="name"
            name="name"
            type="text"
            className={styles.input}
            placeholder="Ej. Perú Cajamarca Orgánico"
            value={form.name}
            onChange={handleChange}
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? 'name-error' : undefined}
          />
          {fieldErrors.name && (
            <span id="name-error" className={styles.fieldError} role="alert">
              {fieldErrors.name}
            </span>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor="origin" className={styles.label}>
            Origen *
          </label>
          <input
            id="origin"
            name="origin"
            type="text"
            className={styles.input}
            placeholder="Ej. Cajamarca, Perú"
            value={form.origin}
            onChange={handleChange}
            aria-invalid={Boolean(fieldErrors.origin)}
            aria-describedby={fieldErrors.origin ? 'origin-error' : undefined}
          />
          {fieldErrors.origin && (
            <span id="origin-error" className={styles.fieldError} role="alert">
              {fieldErrors.origin}
            </span>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor="roast" className={styles.label}>
            Tueste *
          </label>
          <select
            id="roast"
            name="roast"
            className={styles.select}
            value={form.roast}
            onChange={handleChange}
          >
            <option value="Ligero">Ligero</option>
            <option value="Medio">Medio</option>
            <option value="Oscuro">Oscuro</option>
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="process" className={styles.label}>
            Proceso *
          </label>
          <input
            id="process"
            name="process"
            type="text"
            className={styles.input}
            placeholder="Ej. Lavado, Natural, Honey"
            value={form.process}
            onChange={handleChange}
            aria-invalid={Boolean(fieldErrors.process)}
            aria-describedby={fieldErrors.process ? 'process-error' : undefined}
          />
          {fieldErrors.process && (
            <span id="process-error" className={styles.fieldError} role="alert">
              {fieldErrors.process}
            </span>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor="method" className={styles.label}>
            Método recomendado *
          </label>
          <input
            id="method"
            name="method"
            type="text"
            className={styles.input}
            placeholder="Ej. V60, Espresso, Chemex"
            value={form.method}
            onChange={handleChange}
            aria-invalid={Boolean(fieldErrors.method)}
            aria-describedby={fieldErrors.method ? 'method-error' : undefined}
          />
          {fieldErrors.method && (
            <span id="method-error" className={styles.fieldError} role="alert">
              {fieldErrors.method}
            </span>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor="rating" className={styles.label}>
            Puntuación (1 a 5) *
          </label>
          <select
            id="rating"
            name="rating"
            className={styles.select}
            value={form.rating}
            onChange={handleChange}
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} / 5
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className={styles.field}>
        <label htmlFor="notes" className={styles.label}>
          Notas de cata (separadas por comas) *
        </label>
        <input
          id="notes"
          name="notes"
          type="text"
          className={styles.input}
          placeholder="Ej. Chocolate, Naranja, Caramelo"
          value={form.notes}
          onChange={handleChange}
          aria-invalid={Boolean(fieldErrors.notes)}
          aria-describedby={fieldErrors.notes ? 'notes-error' : 'notes-help'}
        />
        <span id="notes-help" className={styles.help}>
          Escribe entre 1 y 5 notas separadas por comas.
        </span>
        {fieldErrors.notes && (
          <span id="notes-error" className={styles.fieldError} role="alert">
            {fieldErrors.notes}
          </span>
        )}
      </div>

      <div className={styles.sensoryGrid}>
        <div className={styles.field}>
          <label htmlFor="acidity" className={styles.label}>
            Acidez (1-5)
          </label>
          <select
            id="acidity"
            name="acidity"
            className={styles.select}
            value={form.acidity}
            onChange={handleChange}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="body" className={styles.label}>
            Cuerpo (1-5)
          </label>
          <select
            id="body"
            name="body"
            className={styles.select}
            value={form.body}
            onChange={handleChange}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="sweetness" className={styles.label}>
            Dulzor (1-5)
          </label>
          <select
            id="sweetness"
            name="sweetness"
            className={styles.select}
            value={form.sweetness}
            onChange={handleChange}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className={styles.field}>
        <label htmlFor="description" className={styles.label}>
          Descripción *
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          className={styles.textarea}
          placeholder="Sensaciones en taza, aroma, retrogusto..."
          value={form.description}
          onChange={handleChange}
          aria-invalid={Boolean(fieldErrors.description)}
          aria-describedby={fieldErrors.description ? 'description-error' : undefined}
        />
        {fieldErrors.description && (
          <span id="description-error" className={styles.fieldError} role="alert">
            {fieldErrors.description}
          </span>
        )}
      </div>

      <label className={styles.checkboxRow} htmlFor="favorite">
        <input
          id="favorite"
          name="favorite"
          type="checkbox"
          checked={form.favorite}
          onChange={handleChange}
        />
        <span>Marcar como favorito desde el inicio</span>
      </label>

      <div className={styles.actions}>
        <button type="submit" className="btn btn-primary" disabled={enviando}>
          {enviando ? 'Guardando...' : 'Guardar café'}
        </button>
        <Link href="/" className="btn btn-secondary">
          Cancelar
        </Link>
      </div>
    </form>
  );
}
