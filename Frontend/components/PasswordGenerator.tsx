'use client';

import { useState } from 'react';
import { Copy, RefreshCw, Check } from 'lucide-react';
import { generatePassword, PasswordOptions } from '@/utils/crypto';
import styles from './PasswordGenerator.module.css';

interface PasswordGeneratorProps {
  onPasswordGenerated?: (password: string) => void;
}

export default function PasswordGenerator({ onPasswordGenerated }: PasswordGeneratorProps) {
  const [password, setPassword] = useState('');
  const [copied, setCopied] = useState(false);
  const [options, setOptions] = useState<PasswordOptions>({
    length: 16,
    includeUppercase: true,
    includeLowercase: true,
    includeNumbers: true,
    includeSymbols: true,
    excludeLookAlikes: false,
  });

  const handleGenerate = () => {
    try {
      const newPassword = generatePassword(options);
      setPassword(newPassword);
      if (onPasswordGenerated) {
        onPasswordGenerated(newPassword);
      }
      setCopied(false);
    } catch (error) {
      alert('Please select at least one character type');
    }
  };

  const handleCopy = async () => {
    if (password) {
      try {
        await navigator.clipboard.writeText(password);
        setCopied(true);
        
        // Auto-clear after 15 seconds
        setTimeout(() => {
          setCopied(false);
        }, 15000);
      } catch (error) {
        console.error('Failed to copy:', error);
      }
    }
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Password Generator</h2>
      
      <div className={styles.passwordDisplay}>
        <input
          type="text"
          value={password}
          readOnly
          placeholder="Click generate to create a password"
          className={styles.passwordInput}
        />
        <button
          onClick={handleCopy}
          disabled={!password}
          className={styles.iconButton}
          title="Copy to clipboard"
        >
          {copied ? <Check size={20} /> : <Copy size={20} />}
        </button>
      </div>

      {copied && (
        <div className={styles.copiedMessage}>
          Copied! Will auto-clear in 15 seconds
        </div>
      )}

      <div className={styles.controls}>
        <div className={styles.sliderControl}>
          <label className={styles.label}>
            Length: <span className={styles.value}>{options.length}</span>
          </label>
          <input
            type="range"
            min="8"
            max="32"
            value={options.length}
            onChange={(e) => setOptions({ ...options, length: parseInt(e.target.value) })}
            className={styles.slider}
          />
        </div>

        <div className={styles.checkboxGroup}>
          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={options.includeUppercase}
              onChange={(e) => setOptions({ ...options, includeUppercase: e.target.checked })}
            />
            <span>Uppercase (A-Z)</span>
          </label>

          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={options.includeLowercase}
              onChange={(e) => setOptions({ ...options, includeLowercase: e.target.checked })}
            />
            <span>Lowercase (a-z)</span>
          </label>

          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={options.includeNumbers}
              onChange={(e) => setOptions({ ...options, includeNumbers: e.target.checked })}
            />
            <span>Numbers (0-9)</span>
          </label>

          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={options.includeSymbols}
              onChange={(e) => setOptions({ ...options, includeSymbols: e.target.checked })}
            />
            <span>Symbols (!@#$%...)</span>
          </label>

          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={options.excludeLookAlikes}
              onChange={(e) => setOptions({ ...options, excludeLookAlikes: e.target.checked })}
            />
            <span>Exclude look-alikes (il1Lo0O)</span>
          </label>
        </div>

        <button onClick={handleGenerate} className={styles.generateButton}>
          <RefreshCw size={20} />
          Generate Password
        </button>
      </div>
    </div>
  );
}

