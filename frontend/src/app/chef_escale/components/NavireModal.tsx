'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Ship, X } from 'lucide-react';
import { createNavireArrivee, updateNavire } from '../../../services/api';

interface Poste {
  id_poste: string;
  longueur_poste_en_m: number;
  largeur_poste_en_m: number;
  profondeur_poste_en_m: number;
  longueur_restante: number;
  largeur_restante: number;
}

interface Navire {
  num_escale: string;
  nom_navire: string;
  longueur_navire_en_m?: number;
  largeur_navire_en_m?: number;
  profondeur_navire_en_m?: number;
  provenance?: string;
  destination?: string;
  date_arrivee_estimee?: string;
  date_arrivee_reelle?: string;
  date_depart_estimee?: string;
  date_depart_reelle?: string;
  etat_navire: string;
}

interface NavireModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (navireData: Partial<Navire>) => void;
  navire?: Navire;
  postes: Poste[];
}

export default function NavireModal({ isOpen, onClose, onSuccess, navire, postes }: NavireModalProps) {
  const [formData, setFormData] = useState<Partial<Navire>>({});
  const [selectedPoste, setSelectedPoste] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  // Sécuriser la prop postes pour éviter les crashs
  const safePostes = postes ?? [];

  const isEdit = !!navire;

  // Log de débogage détaillé
  console.log('=== NAVIRE MODAL DEBUG ===');
  console.log('isOpen:', isOpen);
  console.log('mounted:', mounted);
  console.log('navire:', navire);
  console.log('postes length:', safePostes.length);
  console.log('Component rendered at:', new Date().toISOString());

  useEffect(() => {
    console.log('Modal useEffect - setting mounted to true');
    setMounted(true);
  }, []);

  useEffect(() => {
    console.log('Modal useEffect - isOpen changed to:', isOpen);
    if (isOpen) {
      console.log('Modal ouvert - initialisation des données');
      if (navire) {
        // Mode édition
        setFormData({
          ...navire,
          date_arrivee_estimee: navire.date_arrivee_estimee ? navire.date_arrivee_estimee.split('T')[0] : '',
          date_depart_estimee: navire.date_depart_estimee ? navire.date_depart_estimee.split('T')[0] : ''
        });
        setSelectedPoste('');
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
          date_depart_estimee: '',
          etat_navire: 'A QUAI'
        });
        setSelectedPoste('');
      }
      setError(null);
    }
  }, [isOpen, navire]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form submitted');
    setLoading(true);
    
    try {
      const body = isEdit 
        ? { ...formData, id_poste_new: selectedPoste }
        : { ...formData, id_poste: selectedPoste };

      // Normaliser num_escale avant l'envoi (trim, collapse espaces, uppercase)
      if (body.num_escale) {
        body.num_escale = body.num_escale.trim().replace(/\s+/g, ' ').toUpperCase();
      }
      
      console.log('Payload envoyé:', JSON.stringify(body, null, 2));

      if (isEdit) {
        await updateNavire(navire!.num_escale, body);
      } else {
        await createNavireArrivee(body);
      }

      console.log('Request successful');
      onSuccess(formData);
      onClose();
    } catch (err) {
      console.error('Request failed:', err);
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
    } finally {
      setLoading(false);
    }
  };

  // Ne pas rendre si pas monté ou pas ouvert
  if (!mounted) {
    console.log('Modal not mounted yet, returning null');
    return null;
  }

  if (!isOpen) {
    console.log('Modal not open, returning null');
    return null;
  }

  console.log('Modal is rendering content');

  // Version simplifiée pour test
  const modalContent = (
    <div 
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-[99999]"
      style={{ zIndex: 99999 }}
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        console.log('Overlay clicked');
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div 
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl border border-gray-200"
        style={{ zIndex: 100000 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-row items-center justify-between p-6 pb-4 border-b border-gray-200">
          <h2 className="flex items-center gap-2 text-xl font-semibold text-gray-900">
            <Ship className="h-5 w-5 text-blue-600" />
            {isEdit ? 'Modifier le Navire' : 'Nouveau Navire à Quai'}
          </h2>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              console.log('Close button clicked');
              onClose();
            }}
            className="h-8 w-8 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                <div className="text-red-600 text-sm">{error}</div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Numéro d'escale *</label>
                <Input
                  value={formData.num_escale || ''}
                  onChange={(e) => setFormData({...formData, num_escale: e.target.value})}
                  required
                  disabled={isEdit}
                  placeholder="Ex: ESC001"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Nom du navire *</label>
                <Input
                  value={formData.nom_navire || ''}
                  onChange={(e) => setFormData({...formData, nom_navire: e.target.value})}
                  required
                  placeholder="Ex: MSC Oscar"
                />
              </div>
            </div>

            {!isEdit && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Poste d'accostage *</label>
                <select
                  value={selectedPoste}
                  onChange={(e) => setSelectedPoste(e.target.value)}
                  required
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Sélectionner un poste</option>
                  {safePostes.map((poste) => (
                    <option key={poste.id_poste} value={poste.id_poste}>
                      Poste {poste.id_poste} - {poste.longueur_restante.toFixed(1)}m × {poste.largeur_restante.toFixed(1)}m restants
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  console.log('Cancel button clicked');
                  onClose();
                }}
                disabled={loading}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                disabled={loading || (!isEdit && !selectedPoste)}
              >
                {loading ? 'Enregistrement...' : (isEdit ? 'Mettre à jour' : 'Ajouter le navire')}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );

  console.log('About to create portal');
  
  // Utiliser createPortal pour rendre le modal directement dans document.body
  try {
    const portal = createPortal(modalContent, document.body);
    console.log('Portal created successfully');
    return portal;
  } catch (error) {
    console.error('Error creating portal:', error);
    // Fallback: rendre directement si le portal échoue
    return modalContent;
  }
}
