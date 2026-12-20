const LOCAL_API = 'http://localhost:3000/api';
const PRODUCTION_API = 'https://gridwatchgh-backend.onrender.com/api';

// Public endpoints only. Static hosting cannot keep configuration secrets.
export function getConfig(location = globalThis.location) {
  const hostname = location?.hostname?.toLowerCase();
  const isLocal = ['localhost', '127.0.0.1', '[::1]', '::1'].includes(hostname);
  return Object.freeze({
    apiBaseUrl: isLocal ? LOCAL_API : PRODUCTION_API,
    environment: isLocal ? 'local' : 'production',
    requestTimeoutMs: 20_000,
  });
}
