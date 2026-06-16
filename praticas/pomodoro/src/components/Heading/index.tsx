// src/components/Heading/index.tsx
import { type ReactNode } from 'react';
import styles from './Heading.module.css'; // 👈 Mude de './styles.module.css' para './Heading.module.css'

type HeadingProps = {
  children: ReactNode;
};

export function Heading({ children }: HeadingProps) {
  return (
    <h1 className={styles.title}>
      {children}
    </h1>
  );
}