'use client';

import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import styles from '../chef-escale-enhanced.module.css';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'warning' | 'danger' | 'info';
  isLoading?: boolean;
}

export default function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirmer',
  cancelText = 'Annuler',
  type = 'warning',
  isLoading = false
}: ConfirmationModalProps) {
  if (!isOpen) return null;

  const getTypeStyles = () => {
    switch (type) {
      case 'danger':
        return styles.btnDanger;
      case 'warning':
        return styles.btnWarning;
      default:
        return styles.btnPrimary;
    }
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <div className={styles.modalTitleWrapper}>
            <AlertTriangle className={styles.modalIcon} />
            <h2 className={styles.modalTitle}>{title}</h2>
          </div>
          <button
            onClick={onClose}
            className={styles.modalClose}
            disabled={isLoading}
          >
            <X />
          </button>
        </div>
        
        <div className={styles.modalContent}>
          <p className={styles.modalMessage}>{message}</p>
        </div>
        
        <div className={styles.modalFooter}>
          <button
            onClick={onClose}
            className={`${styles.btn} ${styles.btnOutline}`}
            disabled={isLoading}
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`${styles.btn} ${getTypeStyles()}`}
            disabled={isLoading}
          >
            {isLoading ? 'Traitement...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
