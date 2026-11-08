import { LanguageSwitch } from '@/ui';
import { Physarum2D } from '@/view2d/Physarum2D';
import styles from './App.module.css';

/** Title and the one screen. Physarum has no 3D, so there is no menu */
export function App() {
  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <h1 className={styles.title}>Physarum</h1>
        <LanguageSwitch className={styles.langs} />
      </header>
      <main className={styles.main}>
        <Physarum2D />
      </main>
    </div>
  );
}
