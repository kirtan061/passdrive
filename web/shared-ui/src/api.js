import { handleDemoRequest } from './demoEngine';

export function getApiBase() {
  return (import.meta?.env?.VITE_API_BASE_URL || '').replace(/\/$/, '');
}

export function isStaticHostedWithoutApi() {
  if (getApiBase()) return false;
  if (typeof window === 'undefined') return false;
  return !['localhost', '127.0.0.1'].includes(window.location.hostname);
}

export function createApiClient(storageKey = 'passdrive_tokens') {
  const readTokens = () => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  const writeTokens = (tokens) => {
    if (!tokens) {
      localStorage.removeItem(storageKey);
    } else {
      localStorage.setItem(storageKey, JSON.stringify(tokens));
    }
  };

  async function request(path, { method = 'GET', body, auth = true } = {}) {
    const tokens = readTokens();

    // When deployed on GitHub Pages / static CDN with no Django backend configured,
    // immediately serve the stateful PassDrive demo engine without failing network calls.
    if (isStaticHostedWithoutApi()) {
      return handleDemoRequest(path, {
        method,
        body,
        token: auth ? tokens?.access : null,
      });
    }

    const base = getApiBase();
    const headers = { Accept: 'application/json' };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (auth && tokens?.access) {
      headers.Authorization = `Bearer ${tokens.access}`;
    }

    let res;
    try {
      res = await fetch(`${base}${path}`, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } catch {
      return handleDemoRequest(path, {
        method,
        body,
        token: auth ? tokens?.access : null,
      });
    }

    if (res.status === 401 && auth && tokens?.refresh) {
      const refreshRes = await fetch(`${base}/api/v1/auth/token/refresh/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh: tokens.refresh }),
      });
      if (refreshRes.ok) {
        const refreshed = await refreshRes.json();
        const nextTokens = { ...tokens, access: refreshed.access };
        writeTokens(nextTokens);
        headers.Authorization = `Bearer ${nextTokens.access}`;
        res = await fetch(`${base}${path}`, {
          method,
          headers,
          body: body !== undefined ? JSON.stringify(body) : undefined,
        });
      } else {
        writeTokens(null);
      }
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg =
        data?.detail ||
        Object.values(data || {})[0]?.[0] ||
        Object.values(data || {})[0] ||
        `Request failed (${res.status})`;
      throw new Error(typeof msg === 'string' ? msg : JSON.stringify(msg));
    }
    return data;
  }

  async function login(username, password) {
    writeTokens(null);
    const tokens = await request('/api/v1/auth/token/', {
      method: 'POST',
      body: { username: (username || '').trim(), password },
      auth: false,
    });
    writeTokens(tokens);
    return request('/api/v1/auth/me/');
  }

  async function registerPupil(payload) {
    const data = await request('/api/v1/auth/register/', {
      method: 'POST',
      body: payload,
      auth: false,
    });
    writeTokens({ access: data.access, refresh: data.refresh });
    return data.user;
  }

  function logout() {
    writeTokens(null);
  }

  return {
    request,
    login,
    registerPupil,
    logout,
    hasSession: () => Boolean(readTokens()?.access),
  };
}
