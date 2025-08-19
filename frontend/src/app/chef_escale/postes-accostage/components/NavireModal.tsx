"use client";

import React, { useState, useEffect } from 'react';
import { X, Plus, Ship, Anchor, MapPin, Clock, Ruler, Route, Copy, CheckCircle } from 'lucide-react';
import { PosteAccostage, Navire } from '../../../../types/postes';
import { fmtNum } from '../../../../utils/number';

interface NavireModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Partial<Navire>, posteId: string, navireAmarreMaintenant: boolean) => Promise<void>;
  editingNavire?: Navire | null;
  postes: PosteAccostage[];
  loading?: boolean;
}

interface FormData {
  num_escale?: string;
  nom_navire?: string;
  longueur_navire_en_m?: number;
  largeur_navire_en_m?: number;
  profondeur_navire_en_m?: number;
  provenance?: string;
  destination?: string;
  date_arrivee_estimee?: string;
  date_arrivee_reelle?: string;
  date_depart_estimee?: string;
}

export default function NavireModal({
  isOpen,
  onClose,
  onSubmit,
  editingNavire,
  postes,
  loading = false
}: NavireModalProps) {
  console.log('🔍 NavireModal rendu avec isOpen:', isOpen, 'editingNavire:', editingNavire);
  
  const [formData, setFormData] = useState<FormData>({});
  const [selectedPoste, setSelectedPoste] = useState<string>('');
  const [navireAmarreMaintenant, setNavireAmarreMaintenant] = useState(false);

  // Initialiser le formulaire
  useEffect(() => {
    if (editingNavire) {
      setFormData({
        num_escale: editingNavire.num_escale,
        nom_navire: editingNavire.nom_navire,
        longueur_navire_en_m: editingNavire.longueur_navire_en_m,
        largeur_navire_en_m: editingNavire.largeur_navire_en_m,
        profondeur_navire_en_m: editingNavire.profondeur_navire_en_m,
        provenance: editingNavire.provenance,
        destination: editingNavire.destination,
        date_arrivee_estimee: editingNavire.date_arrivee_estimee,
        date_arrivee_reelle: editingNavire.date_arrivee_reelle,
        date_depart_estimee: editingNavire.date_depart_estimee,
      });
      setSelectedPoste(editingNavire.id_poste || '');
      setNavireAmarreMaintenant(false);
    } else {
      setFormData({
        date_arrivee_estimee: new Date().toISOString().slice(0, 16),
        date_depart_estimee: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
      });
      setSelectedPoste('');
      setNavireAmarreMaintenant(false);
    }
  }, [editingNavire, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPoste) return;
    
    await onSubmit(formData, selectedPoste, navireAmarreMaintenant);
  };

  const handleCopyEtaToAta = () => {
    if (formData.date_arrivee_estimee) {
      setFormData({...formData, date_arrivee_reelle: formData.date_arrivee_estimee});
    }
  };

  if (!isOpen) return null;

  console.log('🔍 Modal devrait s\'afficher maintenant');

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" style={{zIndex: 9999}}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Ship className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {editingNavire ? 'Modifier le Navire' : 'Ajouter un Navire'}
              </h2>
              <p className="text-gray-600 text-sm">
                {editingNavire ? 'Modifiez les informations du navire' : 'Créez un nouveau navire'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            disabled={loading}
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          
          {/* Informations générales */}
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-4">
              <Ship className="w-5 h-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-900">Informations générales</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="num_escale" className="block text-sm font-medium text-gray-700 mb-2">
                  Numéro d'escale *
                </label>
                <input
                  id="num_escale"
                  type="text"
                  value={formData.num_escale || ''}
                  onChange={(e) => setFormData({...formData, num_escale: e.target.value})}
                  required
                  placeholder="Ex: 2024-001"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
              <div>
                <label htmlFor="nom_navire" className="block text-sm font-medium text-gray-700 mb-2">
                  Nom du navire *
                </label>
                <input
                  id="nom_navire"
                  type="text"
                  value={formData.nom_navire || ''}
                  onChange={(e) => setFormData({...formData, nom_navire: e.target.value})}
                  required
                  placeholder="Ex: Ever Given"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
            </div>
          </div>

          {/* Caractéristiques techniques */}
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-4">
              <Ruler className="w-5 h-5 text-green-600" />
              <h3 className="text-lg font-semibold text-gray-900">Caractéristiques techniques</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label htmlFor="longueur_navire" className="block text-sm font-medium text-gray-700 mb-2">
                  Longueur (m)
                </label>
                <input
                  id="longueur_navire"
                  type="number"
                  value={formData.longueur_navire_en_m || ''}
                  onChange={(e) => setFormData({...formData, longueur_navire_en_m: parseFloat(e.target.value)})}
                  placeholder="Ex: 400"
                  min="0"
                  step="0.1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
              <div>
                <label htmlFor="largeur_navire" className="block text-sm font-medium text-gray-700 mb-2">
                  Largeur (m)
                </label>
                <input
                  id="largeur_navire"
                  type="number"
                  value={formData.largeur_navire_en_m || ''}
                  onChange={(e) => setFormData({...formData, largeur_navire_en_m: parseFloat(e.target.value)})}
                  placeholder="Ex: 59"
                  min="0"
                  step="0.1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
              <div>
                <label htmlFor="profondeur_navire" className="block text-sm font-medium text-gray-700 mb-2">
                  Profondeur (m)
                </label>
                <input
                  id="profondeur_navire"
                  type="number"
                  value={formData.profondeur_navire_en_m || ''}
                  onChange={(e) => setFormData({...formData, profondeur_navire_en_m: parseFloat(e.target.value)})}
                  placeholder="Ex: 16"
                  min="0"
                  step="0.1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
            </div>
          </div>

          {/* Trajet */}
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-4">
              <Route className="w-5 h-5 text-purple-600" />
              <h3 className="text-lg font-semibold text-gray-900">Trajet</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="provenance" className="block text-sm font-medium text-gray-700 mb-2">
                  Provenance
                </label>
                <input
                  id="provenance"
                  type="text"
                  value={formData.provenance || ''}
                  onChange={(e) => setFormData({...formData, provenance: e.target.value})}
                  placeholder="Ex: Rotterdam"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
              <div>
                <label htmlFor="destination" className="block text-sm font-medium text-gray-700 mb-2">
                  Destination
                </label>
                <input
                  id="destination"
                  type="text"
                  value={formData.destination || ''}
                  onChange={(e) => setFormData({...formData, destination: e.target.value})}
                  placeholder="Ex: Tanger"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
            </div>
          </div>

          {/* Poste d'accostage */}
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-4">
              <Anchor className="w-5 h-5 text-orange-600" />
              <h3 className="text-lg font-semibold text-gray-900">Poste d'accostage</h3>
            </div>
            <div>
              <label htmlFor="poste" className="block text-sm font-medium text-gray-700 mb-2">
                Sélectionner un poste *
              </label>
              <select
                id="poste"
                value={selectedPoste}
                onChange={(e) => setSelectedPoste(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              >
                <option value="">Sélectionner un poste</option>
                {postes.map(poste => (
                  <option key={poste.id_poste} value={poste.id_poste}>
                    Poste {poste.id_poste} - {fmtNum(poste.longueur_restante ?? poste.longueur_poste_en_m)}m × {fmtNum(poste.largeur_restante ?? poste.largeur_poste_en_m)}m restants
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Dates */}
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5 text-indigo-600" />
              <h3 className="text-lg font-semibold text-gray-900">Dates</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label htmlFor="date_arrivee_estimee" className="block text-sm font-medium text-gray-700 mb-2">
                  Date d'arrivée estimée
                </label>
                <input
                  id="date_arrivee_estimee"
                  type="datetime-local"
                  value={formData.date_arrivee_estimee || ''}
                  onChange={(e) => setFormData({...formData, date_arrivee_estimee: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
              <div>
                <label htmlFor="date_arrivee_reelle" className="block text-sm font-medium text-gray-700 mb-2">
                  Date d'arrivée réelle
                </label>
                <div className="flex gap-2">
                  <input
                    id="date_arrivee_reelle"
                    type="datetime-local"
                    value={formData.date_arrivee_reelle || ''}
                    onChange={(e) => setFormData({...formData, date_arrivee_reelle: e.target.value})}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                  <button
                    type="button"
                    onClick={handleCopyEtaToAta}
                    disabled={!formData.date_arrivee_estimee}
                    className="px-3 py-2 bg-blue-100 hover:bg-blue-200 disabled:bg-gray-100 disabled:text-gray-400 text-blue-700 rounded-lg transition-colors flex items-center gap-1 text-xs font-medium"
                    title="Copier l'heure d'arrivée estimée vers l'arrivée réelle"
                  >
                    <Copy className="w-3 h-3" />
                    ETA→ATA
                  </button>
                </div>
                {!formData.date_arrivee_estimee && (
                  <p className="text-xs text-gray-500 mt-1">Renseignez ETA d'abord</p>
                )}
              </div>
              <div>
                <label htmlFor="date_depart" className="block text-sm font-medium text-gray-700 mb-2">
                  Date de départ prévue
                </label>
                <input
                  id="date_depart"
                  type="datetime-local"
                  value={formData.date_depart_estimee || ''}
                  onChange={(e) => setFormData({...formData, date_depart_estimee: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
            </div>
          </div>

          {/* Options */}
          {!editingNavire && (
            <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <input
                      type="checkbox"
                      id="navireAmarreMaintenant"
                      checked={navireAmarreMaintenant}
                      onChange={(e) => setNavireAmarreMaintenant(e.target.checked)}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <label htmlFor="navireAmarreMaintenant" className="text-sm font-medium text-blue-900">
                      Navire amarré maintenant
                    </label>
                  </div>
                  <p className="text-sm text-blue-700">
                    {navireAmarreMaintenant 
                      ? '✅ Créera l\'occupation et posera ATA = maintenant'
                      : '⏳ Navire en état PRÉVU, pas d\'occupation créée'
                    }
                  </p>
                </div>
              </div>
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-6 py-2.5 border border-gray-300 rounded-lg bg-white text-gray-700 font-medium hover:bg-gray-50 disabled:opacity-50 transition-all"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={loading || !formData.num_escale || !formData.nom_navire || !selectedPoste}
            className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Enregistrement...
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                {editingNavire ? 'Mettre à jour' : 'Ajouter le navire'}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
