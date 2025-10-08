'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Shield, Key, Eye } from 'lucide-react';
import { isAuthenticated } from '@/utils/auth';
import styles from './Home.module.css';

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated()) {
      router.push('/vault');
    }
  }, [router]);

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.hero}>
          <div className={styles.iconWrapper}>
            <Lock size={48} />
          </div>
          <h1 className={styles.title}>Password Manager</h1>
          <p className={styles.subtitle}>
            Generate strong passwords and store them securely with client-side encryption
          </p>
        </div>

        <div className={styles.features}>
          <div className={styles.feature}>
            <div className={styles.featureIcon}>
              <Key size={24} />
            </div>
            <h3>Strong Password Generator</h3>
            <p>Create secure passwords with customizable options</p>
          </div>

          <div className={styles.feature}>
            <div className={styles.featureIcon}>
              <Shield size={24} />
            </div>
            <h3>Client-Side Encryption</h3>
            <p>Your data is encrypted before it leaves your device</p>
          </div>

          <div className={styles.feature}>
            <div className={styles.featureIcon}>
              <Eye size={24} />
            </div>
            <h3>Privacy First</h3>
            <p>Server never sees your plaintext passwords</p>
          </div>
        </div>

        <div className={styles.actions}>
          <button
            onClick={() => router.push('/signup')}
            className={styles.primaryButton}
          >
            Get Started
          </button>
          <button
            onClick={() => router.push('/login')}
            className={styles.secondaryButton}
          >
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
}

