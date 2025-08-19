// src/services/api.ts
const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') || 'http://127.0.0.1:8000';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  // Utiliser la même clé que le login
  return localStorage.getItem('access');
}

type Json = Record<string, any>;

async function parseResponse(res: Response) {
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) {
    return await res.json();
  }
  return await res.text();
}

async function refreshAccessToken(): Promise<string> {
  if (typeof window === 'undefined') throw new Error('No window');
  const refresh = localStorage.getItem('refresh');
  if (!refresh) throw new Error('No refresh token');

  const res = await fetch(`${API_BASE}/api/users/jwt/token/refresh/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh }),
    credentials: 'include',
    cache: 'no-store',
  });

  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try {
      const data = await res.json();
      msg = `HTTP ${res.status}: ${data.detail || data.message || JSON.stringify(data)}`;
    } catch {}
    throw new Error(msg);
  }

  const data = await res.json();
  const newAccess = data.access as string | undefined;
  const newRefresh = data.refresh as string | undefined;
  if (!newAccess) throw new Error('No access token in refresh response');
  // Persist tokens
  try { localStorage.setItem('access', newAccess); } catch {}
  if (newRefresh) {
    try { localStorage.setItem('refresh', newRefresh); } catch {}
  }
  return newAccess;
}

// Fonction pour nettoyer les tokens et rediriger vers login
function handleUnauthorized() {
  if (typeof window !== 'undefined') {
    // Nettoyer tous les tokens
    localStorage.removeItem('access');
    localStorage.removeItem('token');
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh');
    
    // Rediriger vers login
    window.location.href = '/login';
  }
}

export async function apiFetch(path: string, init: RequestInit = {}) {
  const url = path.startsWith('http') ? path : `${API_BASE}${path}`;
  const token = getToken();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string> | undefined),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const res = await fetch(url, {
    ...init,
    headers,
    credentials: 'include',
    cache: 'no-store',
  });

  if (!res.ok) {
    // Try to extract a meaningful error message and auto-refresh if 401
    let rawText: string | null = null;
    let jsonPayload: any = null;
    try {
      rawText = await res.text();
      try {
        jsonPayload = rawText ? JSON.parse(rawText) : null;
      } catch {}
    } catch {}

    const status = res.status;
    const messageFromPayload = jsonPayload && (jsonPayload.detail || jsonPayload.error || jsonPayload.message);

    // Si 401, tenter le refresh automatique
    if (status === 401) {
      try {
        const newAccess = await refreshAccessToken();
        // Retry original request once with new token
        const retryHeaders: Record<string, string> = {
          ...headers,
          Authorization: `Bearer ${newAccess}`,
        };
        const retryRes = await fetch(url, {
          ...init,
          headers: retryHeaders,
          credentials: 'include',
          cache: 'no-store',
        });
        if (!retryRes.ok) {
          // Si le retry échoue aussi, c'est un vrai problème d'auth
          if (retryRes.status === 401) {
            handleUnauthorized();
            const e: any = new Error(`HTTP 401: Session expirée, veuillez vous reconnecter`);
            e.status = 401;
            e.data = jsonPayload ?? rawText;
            throw e;
          }
          // Autre erreur après refresh
          const retryText = await retryRes.text().catch(() => null);
          let retryPayload: any = null;
          try { retryPayload = retryText ? JSON.parse(retryText) : null; } catch {}
          const retryMsg = retryPayload?.detail || retryPayload?.message || retryText || retryRes.statusText || '';
          const retryError: any = new Error(`HTTP ${retryRes.status}${retryMsg ? `: ${retryMsg}` : ''}`);
          retryError.status = retryRes.status;
          retryError.data = retryPayload ?? retryText;
          throw retryError;
        }
        return parseResponse(retryRes);
      } catch (refreshError) {
        // Refresh échoué, nettoyer et rediriger
        handleUnauthorized();
        const e: any = new Error(`HTTP 401: Session expirée, veuillez vous reconnecter`);
        e.status = 401;
        e.data = jsonPayload ?? rawText;
        throw e;
      }
    }

    const detailString =
      typeof messageFromPayload === 'string'
        ? messageFromPayload
        : messageFromPayload != null
          ? JSON.stringify(messageFromPayload)
          : rawText || res.statusText || '';

    const err: any = new Error(`HTTP ${status}${detailString ? `: ${detailString}` : ''}`);
    err.status = status;
    err.data = jsonPayload ?? rawText;
    throw err;
  }

  return parseResponse(res);
}

export const apiGet = (path: string, init: RequestInit = {}) =>
  apiFetch(path, { ...init, method: 'GET' });

// Fonctions pour les affectations (chef d'escale)
export const getAffectationsStatistiques = async () => {
  return apiFetch('/api/chef-escale/affectations/statistiques/');
};

export const getAffectationsJour = async () => {
  return apiFetch('/api/chef-escale/affectations/jour/');
};

export const getAffectationsSemaine = async () => {
  return apiFetch('/api/chef-escale/affectations/semaine/');
};

// Toujours renvoyer des données fraîches (pas de cache)
export const getPostesCapacite = () =>
  apiGet('/api/chef-escale/postes-capacite/', { cache: 'no-store' });

// Fonction pour récupérer les navires à quai (remplace l'ancien endpoint des occupations)
export const getNaviresAQuai = () =>
  apiGet('/api/chef-escale/occupations/actives/', { cache: 'no-store' });

// Alias pour compatibilité avec l'ancien code
export const getOccupationsActives = getNaviresAQuai;

// Fonction pour récupérer l'historique des navires
export const getNaviresHistorique = (periode: string = '7j') =>
  apiGet(`/api/chef-escale/navires/historique/?periode=${periode}`, { cache: 'no-store' });

// Fonction pour créer un navire à l'arrivée
export const createNavireArrivee = async (data: any) => {
  return apiFetch('/api/chef-escale/navires/arrivee/', {
    method: 'POST',
    body: JSON.stringify(data),
  });
};

// Fonction pour mettre à jour un navire
export const updateNavire = async (numEscale: string, data: any) => {
  return apiFetch(`/api/chef-escale/navires/${numEscale}/`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
};

// Fonction pour appareiller un navire
export const appareillerNavire = async (numEscale: string, data: any) => {
  return apiFetch(`/api/chef-escale/navires/${numEscale}/appareillage/`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
};