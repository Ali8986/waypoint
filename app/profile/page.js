import { Title, Text } from '@mantine/core';

import { ProfilePanel } from '@/components/ProfilePanel';
import styles from './page.module.css';

export default function ProfilePage() {
  return (
    <div className={styles.wrapper}>
      <div className={styles.heading}>
        <Text fw={700} c="blue">Profile</Text>
        <Title order={1}>Customize your travel preferences</Title>
      </div>
      <ProfilePanel />
    </div>
  );
}
