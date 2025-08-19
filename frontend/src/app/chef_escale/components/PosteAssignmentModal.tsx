'use client';

import React, { useState, useEffect } from 'react';
import { X, Anchor, Ruler } from 'lucide-react';

interface Poste {
  id_poste: string;
  longueur_poste_en_m: number;
  largeur_poste_en_m: number;
  profondeur_poste_en_m: number;
  etat_poste: "utilisé" | "non utilisé" | "en maintenance";
}

interface Navire {
  num_escale: string;
  nom_navire: string;
  longueur_navire_en_m?: number;
  largeur_navire_en_m?: number;
  profondeur_navire_en_m?: number;
  etat_navire: string;
  id_poste?: string;
}

interface PosteAssignmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  navire: Navire | null;
  postes: Poste[];
  onAssignPoste: (numEscale: string, idPoste: string) => Promise<void>;
}

export default function PosteAssignmentModal({
  isOpen,
  onClose,
  navire,
  postes,
  onAssignPoste
}: PosteAssignmentModalProps) {
  const [selectedPoste, setSelectedPoste] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Réinitialiser la sélection quand le modal s'ouvre
  useEffect(() => {
    if (isOpen && navire) {
      setSelectedPoste(navire.id_poste || '');
      setError(null);
    }
  }, [isOpen, navire]);

  if (!isOpen || !navire) return null;

  const handleAssign = async () => {
    if (!selectedPoste) {
      setError('Veuillez sélectionner un poste');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await onAssignPoste(navire.num_escale, selectedPoste);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Erreur lors de l\'assignation du poste');
    } finally {
      setLoading(false);
    }
  };

  const isPosteCompatible = (poste: Poste): boolean => {
    // Un poste en maintenance n'est jamais compatible
    if (poste.etat_poste === 'en maintenance') {
      return false;
    }
    
    // Si les dimensions du navire ne sont pas connues, on accepte (sauf si en maintenance)
    if (!navire.longueur_navire_en_m || !navire.largeur_navire_en_m || !navire.profondeur_navire_en_m) {
      return true;
    }

    // Vérifier les dimensions
    const dimensionCompatible = (
      poste.longueur_poste_en_m >= navire.longueur_navire_en_m &&
      poste.largeur_poste_en_m >= navire.largeur_navire_en_m &&
      poste.profondeur_poste_en_m >= navire.profondeur_navire_en_m
    );

    return dimensionCompatible;
  };

  const getPosteStatus = (poste: Poste): { text: string; color: string } => {
    if (poste.etat_poste === 'en maintenance') {
      return { text: 'En maintenance', color: 'text-red-600' };
    }
    if (poste.etat_poste === 'utilisé') {
      return { text: 'Occupé', color: 'text-orange-600' };
    }
    if (poste.etat_poste === 'non utilisé') {
      return { text: 'Disponible', color: 'text-green-600' };
    }
    return { text: 'Inconnu', color: 'text-gray-600' };
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Assigner un poste au navire</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X size={24} />
          </button>
        </div>

        {/* Informations du navire */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-medium text-gray-900 mb-2">Navire: {navire.nom_navire}</h3>
          <p className="text-sm text-gray-600">Numéro d'escale: {navire.num_escale}</p>
          <p className="text-sm text-gray-600">État: {navire.etat_navire}</p>
          {navire.longueur_navire_en_m && (
            <div className="flex gap-4 mt-2 text-sm text-gray-600">
              <span>L: {navire.longueur_navire_en_m}m</span>
              <span>l: {navire.largeur_navire_en_m}m</span>
              <span>P: {navire.profondeur_navire_en_m}m</span>
            </div>
          )}
        </div>

        {/* Sélection du poste */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Sélectionner un poste d'accostage
          </label>
          <select
            value={selectedPoste}
            onChange={(e) => setSelectedPoste(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">-- Choisir un poste --</option>
            {postes.map((poste) => (
              <option key={poste.id_poste} value={poste.id_poste}>
                {poste.id_poste} - {getPosteStatus(poste).text}
              </option>
            ))}
          </select>
        </div>

        {/* Liste des postes disponibles */}
        <div className="mb-6">
          <h3 className="font-medium text-gray-900 mb-3">Postes disponibles</h3>
          <div className="grid gap-3">
            {postes.map((poste) => {
              const status = getPosteStatus(poste);
              const compatible = isPosteCompatible(poste);
              const isSelected = selectedPoste === poste.id_poste;

              return (
                <div
                  key={poste.id_poste}
                  className={`
                    p-3 border rounded-lg transition-colors
                    ${isSelected
                      ? 'border-blue-500 bg-blue-50 cursor-pointer'
                      : compatible
                      ? 'border-gray-200 hover:border-gray-300 cursor-pointer'
                      : 'border-red-200 bg-red-50 opacity-60 cursor-not-allowed'
                    }
                  `}
                  onClick={() => compatible && setSelectedPoste(poste.id_poste)}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <Anchor size={16} className="text-gray-500" />
                      <span className="font-medium">{poste.id_poste}</span>
                      <span className={`text-sm ${status.color}`}>
                        ({status.text})
                      </span>
                    </div>
                    {!compatible && (
                      <span className="text-xs text-red-600 bg-red-100 px-2 py-1 rounded">
                        {poste.etat_poste === 'en maintenance' ? 'En maintenance' : 'Incompatible'}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex gap-4 mt-2 text-sm text-gray-600">
                    <span className="flex items-center gap-1">
                      <Ruler size={14} />
                      L: {poste.longueur_poste_en_m}m
                    </span>
                    <span className="flex items-center gap-1">
                      <Ruler size={14} />
                      l: {poste.largeur_poste_en_m}m
                    </span>
                    <span className="flex items-center gap-1">
                      <Ruler size={14} />
                      P: {poste.profondeur_poste_en_m}m
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Messages d'erreur */}
        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded">
            {error}
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
            disabled={loading}
          >
            Annuler
          </button>
          <button
            onClick={handleAssign}
            disabled={!selectedPoste || loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Assignation...' : 'Assigner le poste'}
          </button>
        </div>
      </div>
    </div>
  );
}