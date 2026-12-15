// Barras visuales del perfil sensorial hechas solo con CSS (Server Component)
import styles from './SensoryProfile.module.css';

export default function SensoryProfile({ acidity, body, sweetness }) {
  // Lista de las tres metricas sensoriales sobre 5
  const metrics = [
    { label: 'Acidez', value: acidity },
    { label: 'Cuerpo', value: body },
    { label: 'Dulzor', value: sweetness },
  ];

  return (
    <section className={styles.wrapper} aria-label="Perfil sensorial">
      <h2 className={styles.heading}>Perfil sensorial</h2>

      <div className={styles.list}>
        {metrics.map((metric) => {
          const percent = Math.round((metric.value / 5) * 100);
          return (
            <div key={metric.label} className={styles.row}>
              <div className={styles.labelRow}>
                <span className={styles.label}>{metric.label}</span>
                <span className={styles.score}>{metric.value} / 5</span>
              </div>
              <div
                className={styles.track}
                role="progressbar"
                aria-label={metric.label}
                aria-valuemin={1}
                aria-valuemax={5}
                aria-valuenow={metric.value}
              >
                <div className={styles.fill} style={{ width: `${percent}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
