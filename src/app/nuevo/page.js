// Pagina para registrar un cafe nuevo en el catalogo (Server Component)
import Link from 'next/link';
import CoffeeForm from '@/components/CoffeeForm';
import styles from './page.module.css';

export const metadata = {
  title: 'Añadir café',
  description: 'Registra un nuevo café de especialidad en el catálogo de BeanLog.',
};

export default function NewCoffeePage() {
  return (
    <div className={styles.page}>
      <Link href="/" className={styles.backLink}>
        ← Volver al catálogo
      </Link>

      <header className={styles.header}>
        <h1 className={styles.title}>Añadir nuevo café</h1>
        <p className={styles.subtitle}>
          Completa los datos básicos, las notas de cata y el perfil sensorial.
        </p>
      </header>

      <CoffeeForm />
    </div>
  );
}
