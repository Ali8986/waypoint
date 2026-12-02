'use client';

import { useMemo, useState } from 'react';
import { Alert, Button, Card, Group, NumberInput, Progress, Stack, Text } from '@mantine/core';
import { AlertTriangle, TrendingUp } from 'lucide-react';

import styles from './BudgetPlanner.module.css';

const initialBudget = {
  totalBudget: 5400,
  accommodation: 1800,
  food: 900,
  transport: 1100,
  activities: 850,
  misc: 400,
};

export function BudgetPlanner() {
  const [budget, setBudget] = useState(initialBudget);

  const spent = useMemo(
    () => Object.entries(budget)
      .filter(([key]) => key !== 'totalBudget')
      .reduce((sum, [, value]) => sum + Number(value || 0), 0),
    [budget],
  );

  const remaining = budget.totalBudget - spent;
  const percentUsed = (spent / budget.totalBudget) * 100;
  const isWarning = percentUsed > 80;

  const handleChange = (field, value) => {
    setBudget((current) => ({
      ...current,
      [field]: Number(value || 0),
    }));
  };

  return (
    <div className={styles.grid}>
      <Card withBorder radius="lg" className={styles.card}>
        <Stack gap="lg">
          <Group justify="space-between">
            <div>
              <Text fw={700}>Trip budget</Text>
              <Text size="sm" c="dimmed">Live overview</Text>
            </div>
            <div className={styles.total}>${budget.totalBudget.toLocaleString()}</div>
          </Group>

          <Progress value={Math.min(percentUsed, 100)} color={isWarning ? 'orange' : 'teal'} size="lg" radius="xl" />

          <Stack gap="xs">
            <Text size="sm">Spent: <strong>${spent.toLocaleString()}</strong></Text>
            <Text size="sm">Remaining: <strong>${remaining.toLocaleString()}</strong></Text>
          </Stack>

          {isWarning && (
            <Alert icon={<AlertTriangle size={16} />} color="yellow" title="Budget alert">
              You are approaching your limit. Consider trimming activities or transport.
            </Alert>
          )}
        </Stack>
      </Card>

      <Card withBorder radius="lg" className={styles.card}>
        <Stack gap="lg">
          <Group justify="space-between">
            <Text fw={700}>Line items</Text>
            <Button variant="light" leftSection={<TrendingUp size={14} />}>
              Optimize
            </Button>
          </Group>

          <NumberInput label="Accommodation" value={budget.accommodation} onChange={(value) => handleChange('accommodation', value)} />
          <NumberInput label="Food" value={budget.food} onChange={(value) => handleChange('food', value)} />
          <NumberInput label="Transport" value={budget.transport} onChange={(value) => handleChange('transport', value)} />
          <NumberInput label="Activities" value={budget.activities} onChange={(value) => handleChange('activities', value)} />
          <NumberInput label="Misc" value={budget.misc} onChange={(value) => handleChange('misc', value)} />
          <NumberInput label="Total budget" value={budget.totalBudget} onChange={(value) => handleChange('totalBudget', value)} />
        </Stack>
      </Card>
    </div>
  );
}
