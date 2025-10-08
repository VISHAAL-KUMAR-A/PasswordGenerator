'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Lock, LogOut, Plus, Search, Edit2, Trash2, 
  Eye, EyeOff, Copy, Check, X, ExternalLink 
} from 'lucide-react';
import api from '@/utils/api';
import { getUserData, clearAuthData, isAuthenticated, getEncryptionKey } from '@/utils/auth';
import { encryptData, decryptData, VaultItemData } from '@/utils/crypto';
import PasswordGenerator from '@/components/PasswordGenerator';
import styles from './Vault.module.css';

interface VaultItem {
  _id: string;
  encryptedData: string;
  iv: string;
  createdAt: string;
  updatedAt: string;
}

interface DecryptedVaultItem extends VaultItem {
  decrypted: VaultItemData;
}

export default function VaultPage() {
  const router = useRouter();
  const [items, setItems] = useState<DecryptedVaultItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<DecryptedVaultItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<DecryptedVaultItem | null>(null);
  const [showPasswords, setShowPasswords] = useState<{ [key: string]: boolean }>({});
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const [formData, setFormData] = useState<VaultItemData>({
    title: '',
    username: '',
    password: '',
    url: '',
    notes: '',
  });

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
      return;
    }
    fetchVaultItems();
  }, [router]);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredItems(items);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = items.filter(item => {
        const { title, username, url } = item.decrypted;
        return (
          title.toLowerCase().includes(query) ||
          username.toLowerCase().includes(query) ||
          (url && url.toLowerCase().includes(query))
        );
      });
      setFilteredItems(filtered);
    }
  }, [searchQuery, items]);

  const fetchVaultItems = async () => {
    try {
      const encryptionKey = getEncryptionKey();
      if (!encryptionKey) {
        router.push('/login');
        return;
      }

      const response = await api.get('/vault');
      
      if (response.data.success) {
        const decryptedItems = response.data.data.map((item: VaultItem) => {
          try {
            const decrypted = decryptData(item.encryptedData, item.iv, encryptionKey);
            return { ...item, decrypted };
          } catch (error) {
            console.error('Failed to decrypt item:', error);
            return null;
          }
        }).filter(Boolean);
        
        setItems(decryptedItems);
        setFilteredItems(decryptedItems);
      }
    } catch (error) {
      console.error('Failed to fetch vault items:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddItem = async () => {
    try {
      const encryptionKey = getEncryptionKey();
      if (!encryptionKey) return;

      const { encryptedData, iv } = encryptData(formData, encryptionKey);
      
      const response = await api.post('/vault', { encryptedData, iv });
      
      if (response.data.success) {
        await fetchVaultItems();
        setShowAddModal(false);
        resetForm();
      }
    } catch (error) {
      console.error('Failed to add item:', error);
      alert('Failed to add item');
    }
  };

  const handleUpdateItem = async () => {
    if (!editingItem) return;

    try {
      const encryptionKey = getEncryptionKey();
      if (!encryptionKey) return;

      const { encryptedData, iv } = encryptData(formData, encryptionKey);
      
      const response = await api.put(`/vault/${editingItem._id}`, { encryptedData, iv });
      
      if (response.data.success) {
        await fetchVaultItems();
        setEditingItem(null);
        resetForm();
      }
    } catch (error) {
      console.error('Failed to update item:', error);
      alert('Failed to update item');
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!confirm('Are you sure you want to delete this item?')) return;

    try {
      const response = await api.delete(`/vault/${id}`);
      
      if (response.data.success) {
        await fetchVaultItems();
      }
    } catch (error) {
      console.error('Failed to delete item:', error);
      alert('Failed to delete item');
    }
  };

  const handleCopyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      
      // Auto-clear after 15 seconds
      setTimeout(() => {
        setCopiedField(null);
      }, 15000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const togglePasswordVisibility = (itemId: string) => {
    setShowPasswords(prev => ({ ...prev, [itemId]: !prev[itemId] }));
  };

  const openAddModal = () => {
    resetForm();
    setShowAddModal(true);
  };

  const openEditModal = (item: DecryptedVaultItem) => {
    setFormData(item.decrypted);
    setEditingItem(item);
  };

  const closeModals = () => {
    setShowAddModal(false);
    setEditingItem(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      title: '',
      username: '',
      password: '',
      url: '',
      notes: '',
    });
  };

  const handleLogout = () => {
    clearAuthData();
    router.push('/login');
  };

  const userData = getUserData();

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Loading your vault...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.logo}>
            <Lock size={32} />
            <h1>Password Vault</h1>
          </div>
          <div className={styles.userSection}>
            <span className={styles.userEmail}>{userData?.email}</span>
            <button onClick={handleLogout} className={styles.logoutButton}>
              <LogOut size={20} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.controls}>
          <div className={styles.searchBar}>
            <Search size={20} />
            <input
              type="text"
              placeholder="Search by title, username, or URL..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={styles.searchInput}
            />
          </div>
          <button onClick={openAddModal} className={styles.addButton}>
            <Plus size={20} />
            Add Item
          </button>
        </div>

        {filteredItems.length === 0 ? (
          <div className={styles.emptyState}>
            <Lock size={64} />
            <h2>No items in your vault</h2>
            <p>Click "Add Item" to create your first password entry</p>
          </div>
        ) : (
          <div className={styles.itemsGrid}>
            {filteredItems.map((item) => (
              <div key={item._id} className={styles.item}>
                <div className={styles.itemHeader}>
                  <h3>{item.decrypted.title}</h3>
                  <div className={styles.itemActions}>
                    <button
                      onClick={() => openEditModal(item)}
                      className={styles.iconButton}
                      title="Edit"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button
                      onClick={() => handleDeleteItem(item._id)}
                      className={`${styles.iconButton} ${styles.deleteButton}`}
                      title="Delete"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

                <div className={styles.itemContent}>
                  <div className={styles.field}>
                    <label>Username</label>
                    <div className={styles.fieldValue}>
                      <span>{item.decrypted.username}</span>
                      <button
                        onClick={() => handleCopyToClipboard(item.decrypted.username, `${item._id}-username`)}
                        className={styles.copyButton}
                      >
                        {copiedField === `${item._id}-username` ? <Check size={16} /> : <Copy size={16} />}
                      </button>
                    </div>
                  </div>

                  <div className={styles.field}>
                    <label>Password</label>
                    <div className={styles.fieldValue}>
                      <span className={styles.password}>
                        {showPasswords[item._id] ? item.decrypted.password : '••••••••'}
                      </span>
                      <button
                        onClick={() => togglePasswordVisibility(item._id)}
                        className={styles.copyButton}
                      >
                        {showPasswords[item._id] ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                      <button
                        onClick={() => handleCopyToClipboard(item.decrypted.password, `${item._id}-password`)}
                        className={styles.copyButton}
                      >
                        {copiedField === `${item._id}-password` ? <Check size={16} /> : <Copy size={16} />}
                      </button>
                    </div>
                  </div>

                  {item.decrypted.url && (
                    <div className={styles.field}>
                      <label>URL</label>
                      <div className={styles.fieldValue}>
                        <a
                          href={item.decrypted.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.link}
                        >
                          {item.decrypted.url}
                          <ExternalLink size={14} />
                        </a>
                      </div>
                    </div>
                  )}

                  {item.decrypted.notes && (
                    <div className={styles.field}>
                      <label>Notes</label>
                      <p className={styles.notes}>{item.decrypted.notes}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Add/Edit Modal */}
      {(showAddModal || editingItem) && (
        <div className={styles.modalOverlay} onClick={closeModals}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2>{editingItem ? 'Edit Item' : 'Add New Item'}</h2>
              <button onClick={closeModals} className={styles.closeButton}>
                <X size={24} />
              </button>
            </div>

            <div className={styles.modalContent}>
              <PasswordGenerator 
                onPasswordGenerated={(password) => setFormData({ ...formData, password })}
              />

              <div className={styles.formDivider}></div>

              <div className={styles.form}>
                <div className={styles.inputGroup}>
                  <label>Title *</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., Gmail Account"
                    required
                  />
                </div>

                <div className={styles.inputGroup}>
                  <label>Username *</label>
                  <input
                    type="text"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    placeholder="e.g., john@example.com"
                    required
                  />
                </div>

                <div className={styles.inputGroup}>
                  <label>Password *</label>
                  <input
                    type="text"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Enter or generate a password"
                    required
                  />
                </div>

                <div className={styles.inputGroup}>
                  <label>URL</label>
                  <input
                    type="url"
                    value={formData.url}
                    onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                    placeholder="https://example.com"
                  />
                </div>

                <div className={styles.inputGroup}>
                  <label>Notes</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Additional notes (optional)"
                    rows={3}
                  />
                </div>

                <button
                  onClick={editingItem ? handleUpdateItem : handleAddItem}
                  disabled={!formData.title || !formData.username || !formData.password}
                  className={styles.submitButton}
                >
                  {editingItem ? 'Update Item' : 'Save Item'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {copiedField && (
        <div className={styles.toast}>
          <Check size={20} />
          Copied! Will auto-clear in 15 seconds
        </div>
      )}
    </div>
  );
}

