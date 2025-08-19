"use client";

import React, { useState, useEffect } from 'react';
import { Ship, X } from 'lucide-react';
import { apiFetch } from '../../../services/api';
import { PosteAccostage, Navire } from '../../../types/postes';
import styles from './NavireModal.module.css';

type Poste = PosteAccostage;

interface NavireModalPureCSSProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (navireData: Partial<Navire>) => void;
  navire?: Navire;
  postes: Poste[];
}

export default function NavireModalPureCSS({ 
  open, 
  onOpenChange, 
  onSuccess, 
  navire, 
  postes 
}: NavireModalPureCSSProps) {
  const [formData, setFormData] = useState<Partial<Navire>>({});
  const [selectedPoste, setSelectedPoste] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const safePostes = postes ?? [];
  const isEdit = !!navire;

  // Initialiser le formulaire quand le modal s'ouvre
  useEffect(() => {
    if (open) {
      if (navire) {
        // Mode édition
        setFormData({
          ...navire,
          // Convertir les dates ISO en format datetime-local
          date_arrivee_estimee: navire.date_arrivee_estimee ? 
            navire.date_arrivee_estimee.replace('Z', '').slice(0, 16) : '',
          date_arrivee_reelle: navire.date_arrivee_reelle ? 
            navire.date_arrivee_reelle.replace('Z', '').slice(0, 16) : '',
          date_depart_estimee: navire.date_depart_estimee ? 
            navire.date_depart_estimee.replace('Z', '').slice(0, 16) : '',
          date_depart_reelle: navire.date_depart_reelle ? 
            navire.date_depart_reelle.replace('Z', '').slice(0, 16) : '',
          date_appareillage: navire.date_appareillage || ''
        });
        setSelectedPoste(navire.id_poste || '');
      } else {
        // Mode création
        setFormData({
          num_escale: '',
          nom_navire: '',
          longueur_navire_en_m: undefined,
          largeur_navire_en_m: undefined,
          profondeur_navire_en_m: undefined,
          provenance: '',
          destination: '',
          date_arrivee_estimee: '',
          date_arrivee_reelle: '',
          date_depart_estimee: '',
          date_depart_reelle: '',
          date_appareillage: '',
          etat_navire: 'A QUAI'
        });
        setSelectedPoste('');
      }
      setError(null);
    }
  }, [open, navire]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    console.log('🔍 handleSubmit appelé, mode édition:', isEdit);
    
    try {
      // Préparer les données à envoyer
      const submitData = { ...formData };
      console.log('📤 Données initiales:', submitData);
      
      // Normaliser num_escale avant l'envoi
      if (submitData.num_escale) {
        submitData.num_escale = submitData.num_escale.trim().replace(/\s+/g, ' ').toUpperCase();
      }

      // Ajouter le poste sélectionné
      if (isEdit) {
        // En mode édition, utiliser id_poste directement
        submitData.id_poste = selectedPoste;
      } else {
        // En mode création, utiliser id_poste
        submitData.id_poste = selectedPoste;
      }
      console.log('📤 Données avec poste:', submitData);

      // Convertir les dates vides en null pour l'API
      const dateFields = [
        'date_arrivee_estimee', 'date_arrivee_reelle', 
        'date_depart_estimee', 'date_depart_reelle'
      ];
      
      dateFields.forEach(field => {
        if (submitData[field as keyof typeof submitData] === '') {
          submitData[field as keyof typeof submitData] = null;
        }
      });

      // Ne pas envoyer date_appareillage (géré automatiquement par l'API)
      delete submitData.date_appareillage;
      
      if (isEdit) {
        // Utiliser l'endpoint de mise à jour
        console.log('🔍 Tentative de mise à jour avec apiFetch...');
        const response = await apiFetch(`/api/chef-escale/navires/${navire!.num_escale}/`, {
          method: 'PATCH',
          body: JSON.stringify(submitData)
        });
        
        // apiFetch gère automatiquement les erreurs, si on arrive ici c'est un succès
        console.log('✅ Mise à jour réussie:', response);
        onSuccess(response); // Passer la réponse de l'API
      } else {
        // Utiliser l'endpoint de création
        console.log('🔍 Tentative de création avec apiFetch...');
        console.log('🔍 URL:', '/api/chef-escale/navires/arrivee/');
        console.log('🔍 Données:', submitData);
        
        const response = await apiFetch('/api/chef-escale/navires/arrivee/', {
          method: 'POST',
          body: JSON.stringify(submitData)
        });
        
        // apiFetch gère automatiquement les erreurs, si on arrive ici c'est un succès
        console.log('✅ Création réussie:', response);
        onSuccess(response); // Passer la réponse de l'API
      }

      // Fermer le modal après le succès
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    setError(null);
    setLoading(false);
  };

  if (!open) return null;

  return (
    <div className={styles.modalOverlay} onClick={handleClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>
            <Ship className={styles.modalIcon} />
            {isEdit ? 'Modifier le Navire' : 'Nouveau Navire à Quai'}
          </h2>
          <button className={styles.modalCloseButton} onClick={handleClose}>
            <X className={styles.closeIcon} />
          </button>
        </div>

        <div className={styles.modalBody}>
          <form onSubmit={handleSubmit} className={styles.form}>
            {error && (
              <div className={styles.errorMessage}>
                <div className={styles.errorText}>{error}</div>
              </div>
            )}

            {/* Informations de base */}
            <div className={styles.formGrid}>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Numéro d'escale *</label>
                <input
                  type="text"
                  value={formData.num_escale || ''}
                  onChange={(e) => setFormData({...formData, num_escale: e.target.value})}
                  required
                  disabled={isEdit}
                  placeholder="Ex: ESC001"
                  className={styles.formInput}
                />
              </div>

              <div className={styles.formField}>
                <label className={styles.formLabel}>Nom du navire *</label>
                <input
                  type="text"
                  value={formData.nom_navire || ''}
                  onChange={(e) => setFormData({...formData, nom_navire: e.target.value})}
                  required
                  placeholder="Ex: MSC Oscar"
                  className={styles.formInput}
                />
              </div>
            </div>

            {/* Dimensions du navire */}
            <div className={styles.formGrid}>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Longueur (m)</label>
                <input
                  type="number"
                  value={formData.longueur_navire_en_m || ''}
                  onChange={(e) => setFormData({...formData, longueur_navire_en_m: e.target.value ? parseInt(e.target.value) : undefined})}
                  placeholder="Ex: 300"
                  className={styles.formInput}
                  min="1"
                  step="0.1"
                />
              </div>

              <div className={styles.formField}>
                <label className={styles.formLabel}>Largeur (m)</label>
                <input
                  type="number"
                  value={formData.largeur_navire_en_m || ''}
                  onChange={(e) => setFormData({...formData, largeur_navire_en_m: e.target.value ? parseInt(e.target.value) : undefined})}
                  placeholder="Ex: 45"
                  className={styles.formInput}
                  min="1"
                  step="0.1"
                />
              </div>
            </div>

            <div className={styles.formField}>
              <label className={styles.formLabel}>Profondeur (m)</label>
              <input
                type="number"
                value={formData.profondeur_navire_en_m || ''}
                onChange={(e) => setFormData({...formData, profondeur_navire_en_m: e.target.value ? parseInt(e.target.value) : undefined})}
                placeholder="Ex: 15"
                className={styles.formInput}
                min="1"
                step="0.1"
              />
            </div>

            {/* Provenance et destination */}
            <div className={styles.formGrid}>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Provenance</label>
                <input
                  type="text"
                  value={formData.provenance || ''}
                  onChange={(e) => setFormData({...formData, provenance: e.target.value})}
                  placeholder="Ex: Rotterdam"
                  className={styles.formInput}
                />
              </div>

              <div className={styles.formField}>
                <label className={styles.formLabel}>Destination</label>
                <input
                  type="text"
                  value={formData.destination || ''}
                  onChange={(e) => setFormData({...formData, destination: e.target.value})}
                  placeholder="Ex: Shanghai"
                  className={styles.formInput}
                />
              </div>
            </div>

            {/* Poste d'accostage (seulement pour la création) */}
            {!isEdit && (
              <div className={styles.formField}>
                <label className={styles.formLabel}>Poste d'accostage *</label>
                <select
                  value={selectedPoste}
                  onChange={(e) => setSelectedPoste(e.target.value)}
                  required
                  className={styles.formSelect}
                >
                  <option value="">Sélectionner un poste</option>
                  {safePostes.map((poste) => (
                    <option key={poste.id_poste} value={poste.id_poste}>
                      Poste {poste.id_poste} - {poste.longueur_restante?.toFixed(1) || 'N/A'}m × {poste.largeur_restante?.toFixed(1) || 'N/A'}m restants
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Poste d'accostage en mode édition */}
            {isEdit && (
              <div className={styles.formField}>
                <label className={styles.formLabel}>Poste d'accostage</label>
                <select
                  value={selectedPoste}
                  onChange={(e) => setSelectedPoste(e.target.value)}
                  className={styles.formSelect}
                >
                  <option value="">Sélectionner un poste</option>
                  {safePostes.map((poste) => (
                    <option key={poste.id_poste} value={poste.id_poste}>
                      Poste {poste.id_poste} - {poste.longueur_restante?.toFixed(1) || 'N/A'}m × {poste.largeur_restante?.toFixed(1) || 'N/A'}m restants
                    </option>
                  ))}
                </select>
                <small className={styles.formHelp}>
                  Changer le poste libérera automatiquement l'ancien poste
                </small>
              </div>
            )}

            {/* Dates estimées */}
            <div className={styles.formGrid}>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Date d'arrivée estimée</label>
                <input
                  type="datetime-local"
                  value={formData.date_arrivee_estimee || ''}
                  onChange={(e) => setFormData({...formData, date_arrivee_estimee: e.target.value})}
                  className={styles.formInput}
                />
              </div>

              <div className={styles.formField}>
                <label className={styles.formLabel}>Date de départ estimée</label>
                <input
                  type="datetime-local"
                  value={formData.date_depart_estimee || ''}
                  onChange={(e) => setFormData({...formData, date_depart_estimee: e.target.value})}
                  className={styles.formInput}
                />
              </div>
            </div>

            {/* Dates réelles (seulement en mode édition) */}
            {isEdit && (
              <div className={styles.formGrid}>
                <div className={styles.formField}>
                  <label className={styles.formLabel}>Date d'arrivée réelle</label>
                  <input
                    type="datetime-local"
                    value={formData.date_arrivee_reelle || ''}
                    onChange={(e) => setFormData({...formData, date_arrivee_reelle: e.target.value})}
                    className={styles.formInput}
                  />
                </div>

                <div className={styles.formField}>
                  <label className={styles.formLabel}>Date de départ réelle</label>
                  <input
                    type="datetime-local"
                    value={formData.date_depart_reelle || ''}
                    onChange={(e) => setFormData({...formData, date_depart_reelle: e.target.value})}
                    className={styles.formInput}
                  />
                </div>
              </div>
            )}

            {/* Date d'appareillage (lecture seule) */}
            {isEdit && formData.date_appareillage && (
              <div className={styles.formField}>
                <label className={styles.formLabel}>Date d'appareillage</label>
                <input
                  type="text"
                  value={formData.date_appareillage}
                  disabled
                  className={`${styles.formInput} ${styles.formInputDisabled}`}
                  title="Cette date est automatiquement remplie lors de l'appareillage"
                />
              </div>
            )}

            {/* État du navire */}
            <div className={styles.formField}>
              <label className={styles.formLabel}>État du navire</label>
              <select
                value={formData.etat_navire || 'A QUAI'}
                onChange={(e) => setFormData({...formData, etat_navire: e.target.value})}
                className={styles.formSelect}
              >
                <option value="A QUAI">À quai</option>
                <option value="EN RADE">En rade</option>
                <option value="PRÉVU">Prévu</option>
                <option value="APPAREILLAGE">En appareillage</option>
              </select>
            </div>

            <div className={styles.formActions}>
              <button
                type="button"
                onClick={handleClose}
                disabled={loading}
                className={styles.buttonSecondary}
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={loading || (!isEdit && !selectedPoste)}
                className={styles.buttonPrimary}
              >
                {loading ? 'Enregistrement...' : (isEdit ? 'Mettre à jour' : 'Ajouter le navire')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
