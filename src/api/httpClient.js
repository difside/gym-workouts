import { getRuntimeConfig } from '../config/runtimeConfig.js';

export class ApiError extends Error {
  constructor(message, { status, details } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status || 0;
    this.details = details || null;
  }
}

export function createHttpClient(config = getRuntimeConfig()) {
  const baseUrl = String(config.apiBaseUrl || '').replace(/\/$/, '');

  async function request(path, options = {}) {
    if (!baseUrl) {
      throw new ApiError('API base URL is not configured');
    }

    const response = await fetch(baseUrl + path, {
      ...options,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    });

    const isJson = response.headers.get('content-type')?.includes('application/json');
    const body = isJson ? await response.json().catch(() => null) : await response.text().catch(() => '');

    if (!response.ok) {
      throw new ApiError(body?.message || response.statusText || 'Request failed', {
        status: response.status,
        details: body
      });
    }

    return body;
  }

  return {
    get: path => request(path),
    post: (path, payload) => request(path, { method: 'POST', body: JSON.stringify(payload) }),
    patch: (path, payload) => request(path, { method: 'PATCH', body: JSON.stringify(payload) }),
    delete: path => request(path, { method: 'DELETE' })
  };
}
