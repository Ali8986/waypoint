import { Title, Text } from '@mantine/core';

import { BudgetPlanner } from '@/components/BudgetPlanner';
import styles from './page.module.css';

export default function BudgetPage() {
  return (
    <div className={styles.wrapper}>
      <div className={styles.heading}>
        <Text fw={700} c="blue">Budget Planner</Text>
        <Title order={1}>Keep every spend in balance</Title>
      </div>
      <BudgetPlanner />
    </div>
  );
}
