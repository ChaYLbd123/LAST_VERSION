"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Ship, X } from 'lucide-react';
import { createNavireArrivee, updateNavire } from '../../../services/api';
import { PosteAccostage, Navire } from '../../../types/postes';

type Poste = PosteAccostage;

interface NavireModalShadcnProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (navireData: Partial<Navire>) => void;
  navire?: Navire;
  postes: Poste[];
}

export default function NavireModalShadcn({ 
  open, 
  onOpenChange, 
  onSuccess, 
  navire, 
  postes 
}: NavireModalShadcnProps) {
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
          date_arrivee_estimee: navire.date_arrivee_estimee ? navire.date_arrivee_estimee.split('T')[0] : '',
          date_depart_estimee: navire.date_depart_estimee ? navire.date_depart_estimee.split('T')[0] : ''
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
          date_depart_estimee: '',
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
    
    try {
      const body = isEdit 
        ? { ...formData, id_poste_new: selectedPoste }
        : { ...formData, id_poste: selectedPoste };

      // Normaliser num_escale avant l'envoi
      if (body.num_escale) {
        body.num_escale = body.num_escale.trim().replace(/\s+/g, ' ').toUpperCase();
      }
      
      if (isEdit) {
        await updateNavire(navire!.num_escale, body);
      } else {
        await createNavireArrivee(body);
      }

      onSuccess(formData);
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

  // Modal custom avec z-index garanti
  return (
    <div 
      className={`fixed inset-0 bg-black/50 flex items-center justify-center z-50 transition-all duration-200 ${
        open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      style={{ 
        display: open ? 'flex' : 'none',
        zIndex: 50
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleClose();
        }
      }}
    >
      <div 
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl border border-gray-200 transform transition-all duration-200"
        style={{ 
          transform: open ? 'scale(100%) translateY(0)' : 'scale(95%) translateY(20px)',
          zIndex: 51
        }}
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
            onClick={handleClose}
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
                      Poste {poste.id_poste} - {poste.longueur_restante?.toFixed(1) || 'N/A'}m × {poste.largeur_restante?.toFixed(1) || 'N/A'}m restants
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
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
}
