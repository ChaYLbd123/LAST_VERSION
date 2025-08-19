'use client';

import React, { useState, useEffect } from 'react';
import { X, Calendar, Ship, MapPin } from 'lucide-react';
import { updateNavire } from '../../../services/api';
import styles from '../chef-escale-enhanced.module.css';

interface Navire {
  nom_navire: string;
  num_escale: string;
  id_poste?: string;
  date_arrivee_estimee?: string;
  date_arrivee_reelle?: string;
  date_depart_estimee?: string;
  date_depart_reelle?: string;
  etat_navire: string;
  longueur_navire_en_m?: number;
  largeur_navire_en_m?: number;
  profondeur_navire_en_m?: number;
  provenance?: string;
  destination?: string;
}

interface ModalModifierNavireProps {
  isOpen: boolean;
  onClose: () => void;
  navire: Navire | null;
  onSuccess: (navireModifie: Navire) => void;
}

export default function ModalModifierNavire({ 
  isOpen, 
  onClose, 
  navire, 
  onSuccess 
}: ModalModifierNavireProps) {
  const [formData, setFormData] = useState<Partial<Navire>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pré-remplir le formulaire quand le navire change
  useEffect(() => {
    if (navire) {
      setFormData({
        nom_navire: navire.nom_navire,
        longueur_navire_en_m: navire.longueur_navire_en_m,
        largeur_navire_en_m: navire.largeur_navire_en_m,
        profondeur_navire_en_m: navire.profondeur_navire_en_m,
        provenance: navire.provenance,
        destination: navire.destination,
        date_arrivee_estimee: navire.date_arrivee_estimee,
        date_arrivee_reelle: navire.date_arrivee_reelle,
        date_depart_estimee: navire.date_depart_estimee,
        date_depart_reelle: navire.date_depart_reelle,
      });
      setError(null);
    }
  }, [navire]);

  // Helper pour formater les dates pour les inputs datetime-local
  const formatDateForInput = (dateString?: string | null): string => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return date.toISOString().slice(0, 16);
    } catch {
      return '';
    }
  };

  // Helper pour formater les dates pour l'affichage
  const formatDateDisplay = (dateString?: string | null): string => {
    if (!dateString) return '—';
    try {
      const date = new Date(dateString);
      return date.toLocaleString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return '—';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!navire) return;

    setLoading(true);
    setError(null);

    try {
      // Préparer les données pour l'API
      const updateData = {
        ...formData,
        // Convertir les dates vides en null
        date_arrivee_estimee: formData.date_arrivee_estimee || null,
        date_arrivee_reelle: formData.date_arrivee_reelle || null,
        date_depart_estimee: formData.date_depart_estimee || null,
        date_depart_reelle: formData.date_depart_reelle || null,
      };

      // Appeler l'API de mise à jour
      const response = await updateNavire(navire.num_escale, updateData);
      
      // Succès : mettre à jour le navire localement
      const navireModifie = {
        ...navire,
        ...updateData
      };
      
      onSuccess(navireModifie);
      onClose();
      
    } catch (err: any) {
      console.error('Erreur lors de la modification:', err);
      setError(err.message || 'Erreur lors de la modification du navire');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      onClose();
    }
  };

  if (!isOpen || !navire) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <div className={styles.modalTitleWrapper}>
            <Ship className={styles.modalIcon} />
            <h2 className={styles.modalTitle}>Modifier le navire</h2>
          </div>
          <button
            onClick={handleClose}
            className={styles.modalClose}
            disabled={loading}
          >
            <X />
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.modalForm}>
          {error && (
            <div className={styles.errorMessage}>
              {error}
            </div>
          )}

          {/* Informations de base */}
          <div className={styles.formSection}>
            <h3 className={styles.formSectionTitle}>
              <Ship size={16} />
              Informations du navire
            </h3>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label htmlFor="nom_navire">Nom du navire *</label>
                <input
                  id="nom_navire"
                  type="text"
                  value={formData.nom_navire || ''}
                  onChange={(e) => setFormData({...formData, nom_navire: e.target.value})}
                  required
                  disabled={loading}
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="num_escale">Numéro d'escale</label>
                <input
                  id="num_escale"
                  type="text"
                  value={navire.num_escale}
                  disabled
                  className={styles.disabledInput}
                />
                <small>Le numéro d'escale ne peut pas être modifié</small>
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="id_poste">Poste d'accostage</label>
                <input
                  id="id_poste"
                  type="text"
                  value={navire.id_poste || '—'}
                  disabled
                  className={styles.disabledInput}
                />
                <small>Le poste d'accostage ne peut pas être modifié</small>
              </div>
            </div>
          </div>

          {/* Dimensions */}
          <div className={styles.formSection}>
            <h3 className={styles.formSectionTitle}>
              <MapPin size={16} />
              Dimensions
            </h3>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label htmlFor="longueur_navire">Longueur (m)</label>
                <input
                  id="longueur_navire"
                  type="number"
                  value={formData.longueur_navire_en_m || ''}
                  onChange={(e) => setFormData({...formData, longueur_navire_en_m: e.target.value ? parseFloat(e.target.value) : undefined})}
                  disabled={loading}
                  min="0"
                  step="0.1"
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="largeur_navire">Largeur (m)</label>
                <input
                  id="largeur_navire"
                  type="number"
                  value={formData.largeur_navire_en_m || ''}
                  onChange={(e) => setFormData({...formData, largeur_navire_en_m: e.target.value ? parseFloat(e.target.value) : undefined})}
                  disabled={loading}
                  min="0"
                  step="0.1"
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="profondeur_navire">Profondeur (m)</label>
                <input
                  id="profondeur_navire"
                  type="number"
                  value={formData.profondeur_navire_en_m || ''}
                  onChange={(e) => setFormData({...formData, profondeur_navire_en_m: e.target.value ? parseFloat(e.target.value) : undefined})}
                  disabled={loading}
                  min="0"
                  step="0.1"
                />
              </div>
            </div>
          </div>

          {/* Itinéraire */}
          <div className={styles.formSection}>
            <h3 className={styles.formSectionTitle}>
              <MapPin size={16} />
              Itinéraire
            </h3>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label htmlFor="provenance">Provenance</label>
                <input
                  id="provenance"
                  type="text"
                  value={formData.provenance || ''}
                  onChange={(e) => setFormData({...formData, provenance: e.target.value})}
                  disabled={loading}
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="destination">Destination</label>
                <input
                  id="destination"
                  type="text"
                  value={formData.destination || ''}
                  onChange={(e) => setFormData({...formData, destination: e.target.value})}
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          {/* Dates */}
          <div className={styles.formSection}>
            <h3 className={styles.formSectionTitle}>
              <Calendar size={16} />
              Dates
            </h3>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label htmlFor="date_arrivee_estimee">ETA (Arrivée estimée)</label>
                <input
                  id="date_arrivee_estimee"
                  type="datetime-local"
                  value={formatDateForInput(formData.date_arrivee_estimee)}
                  onChange={(e) => setFormData({...formData, date_arrivee_estimee: e.target.value})}
                  disabled={loading}
                />
                {navire.date_arrivee_estimee && (
                  <small>Actuel: {formatDateDisplay(navire.date_arrivee_estimee)}</small>
                )}
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="date_arrivee_reelle">ATA (Arrivée réelle)</label>
                <input
                  id="date_arrivee_reelle"
                  type="datetime-local"
                  value={formatDateForInput(formData.date_arrivee_reelle)}
                  onChange={(e) => setFormData({...formData, date_arrivee_reelle: e.target.value})}
                  disabled={loading}
                />
                {navire.date_arrivee_reelle && (
                  <small>Actuel: {formatDateDisplay(navire.date_arrivee_reelle)}</small>
                )}
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="date_depart_estimee">ETD (Départ estimé)</label>
                <input
                  id="date_depart_estimee"
                  type="datetime-local"
                  value={formatDateForInput(formData.date_depart_estimee)}
                  onChange={(e) => setFormData({...formData, date_depart_estimee: e.target.value})}
                  disabled={loading}
                />
                {navire.date_depart_estimee && (
                  <small>Actuel: {formatDateDisplay(navire.date_depart_estimee)}</small>
                )}
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="date_depart_reelle">ATD (Départ réel)</label>
                <input
                  id="date_depart_reelle"
                  type="datetime-local"
                  value={formatDateForInput(formData.date_depart_reelle)}
                  onChange={(e) => setFormData({...formData, date_depart_reelle: e.target.value})}
                  disabled={loading}
                />
                {navire.date_depart_reelle && (
                  <small>Actuel: {formatDateDisplay(navire.date_depart_reelle)}</small>
                )}
              </div>
            </div>
          </div>

          {/* Boutons d'action */}
          <div className={styles.modalFooter}>
            <button
              type="button"
              onClick={handleClose}
              className={`${styles.btn} ${styles.btnOutline}`}
              disabled={loading}
            >
              Annuler
            </button>
            <button
              type="submit"
              className={`${styles.btn} ${styles.btnPrimary}`}
              disabled={loading || !formData.nom_navire}
            >
              {loading ? 'Modification...' : 'Modifier le navire'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
