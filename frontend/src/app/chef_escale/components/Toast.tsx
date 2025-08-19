import React, { useEffect } from 'react';
import { CheckCircle, XCircle, X } from 'lucide-react';
import styles from '../chef-escale-enhanced.module.css';

interface ToastProps {
  message: string;
  type: 'success' | 'error';
  isVisible: boolean;
  onClose: () => void;
  duration?: number;
}

export const Toast: React.FC<ToastProps> = ({
  message,
  type,
  isVisible,
  onClose,
  duration = 5000
}) => {
  useEffect(() => {
    if (isVisible && duration > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [isVisible, duration, onClose]);

  if (!isVisible) return null;

  const getToastStyles = () => {
    switch (type) {
      case 'success':
        return {
          containerClass: styles['toast-success'],
          icon: <CheckCircle size={20} />,
          iconClass: styles['toast-icon-success']
        };
      case 'error':
        return {
          containerClass: styles['toast-error'],
          icon: <XCircle size={20} />,
          iconClass: styles['toast-icon-error']
        };
      default:
        return {
          containerClass: styles['toast-info'],
          icon: <CheckCircle size={20} />,
          iconClass: styles['toast-icon-info']
        };
    }
  };

  const toastStyles = getToastStyles();

  return (
    <div className={`${styles['toast-container']} ${toastStyles.containerClass}`}>
      <div className={toastStyles.iconClass}>
        {toastStyles.icon}
      </div>
      <div className={styles['toast-content']}>
        <p className={styles['toast-message']}>{message}</p>
      </div>
      <button
        onClick={onClose}
        className={styles['toast-close']}
        aria-label="Fermer la notification"
      >
        <X size={16} />
      </button>
    </div>
  );
};
