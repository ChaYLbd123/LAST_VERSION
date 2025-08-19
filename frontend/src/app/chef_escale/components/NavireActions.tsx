'use client';

import React, { useState } from 'react';
import { Anchor, Ship, Calendar, Edit } from 'lucide-react';

interface NavireActionsProps {
  navire: {
    num_escale: string;
    nom_navire: string;
    etat_navire: string;
    date_arrivee_estimee?: string;
    date_depart_estimee?: string;
    date_arrivee_reelle?: string;
    date_depart_reelle?: string;
  };
  onAmarrage: (numEscale: string) => Promise<void>;
  onAppareillage: (numEscale: string) => Promise<void>;
  onEditNavire: (navire: any) => void;
  onRefresh: () => void;
}

export default function NavireActions({ navire, onAmarrage, onAppareillage, onEditNavire, onRefresh }: NavireActionsProps) {
  const [loading, setLoading] = useState(false);

  const handleAmarrage = async () => {
    setLoading(true);
    try {
      await onAmarrage(navire.num_escale);
      onRefresh();
    } catch (error) {
      console.error('Erreur lors de l\'amarrage:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAppareillage = async () => {
    setLoading(true);
    try {
      await onAppareillage(navire.num_escale);
      onRefresh();
    } catch (error) {
      console.error('Erreur lors de l\'appareillage:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString?: string) => {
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

  const getStatusColor = (etat: string) => {
    switch (etat) {
      case 'A QUAI': return 'bg-green-100 text-green-800 border-green-200';
      case 'EN RADE': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'APPAREILLAGE': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'PRÉVU': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
      {/* Header avec nom et état */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{navire.nom_navire}</h3>
          <p className="text-sm text-gray-500">Escale {navire.num_escale}</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(navire.etat_navire)}`}>
          {navire.etat_navire}
        </span>
      </div>

      {/* Dates estimées et réelles */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
            <Calendar className="w-4 h-4" />
            <span>ETA</span>
          </div>
          <div className="text-sm font-medium text-gray-900">
            {formatDate(navire.date_arrivee_estimee)}
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
            <Calendar className="w-4 h-4" />
            <span>ETD</span>
          </div>
          <div className="text-sm font-medium text-gray-900">
            {formatDate(navire.date_depart_estimee)}
          </div>
        </div>
      </div>

      {/* Dates réelles si disponibles */}
      {(navire.date_arrivee_reelle || navire.date_depart_reelle) && (
        <div className="grid grid-cols-2 gap-4 mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div>
            <div className="flex items-center gap-2 text-sm text-blue-700 mb-1">
              <Calendar className="w-4 h-4" />
              <span>ATA</span>
            </div>
            <div className="text-sm font-medium text-blue-900">
              {formatDate(navire.date_arrivee_reelle)}
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2 text-sm text-blue-700 mb-1">
              <Calendar className="w-4 h-4" />
              <span>ATD</span>
            </div>
            <div className="text-sm font-medium text-blue-900">
              {formatDate(navire.date_depart_reelle)}
            </div>
          </div>
        </div>
      )}

      {/* Actions selon l'état */}
      <div className="flex gap-2">
        {/* Bouton d'édition toujours visible */}
        <button
          onClick={() => onEditNavire(navire)}
          className="px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center gap-2"
        >
          <Edit className="w-4 h-4" />
          Modifier
        </button>

        {navire.etat_navire === 'PRÉVU' && (
          <button
            onClick={handleAmarrage}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Anchor className="w-4 h-4" />
            {loading ? 'Amarrage...' : 'Amarrer au poste'}
          </button>
        )}
        
        {navire.etat_navire === 'A QUAI' && (
          <button
            onClick={handleAppareillage}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Ship className="w-4 h-4" />
            {loading ? 'Appareillage...' : 'Appareiller'}
          </button>
        )}
        
        {navire.etat_navire === 'EN RADE' && (
          <button
            onClick={handleAmarrage}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Anchor className="w-4 h-4" />
            {loading ? 'Amarrage...' : 'Amarrer au poste'}
          </button>
        )}
      </div>
    </div>
  );
}
