export function getRuntimeConfig() {
  const env = window.GYM_WORKOUTS_CONFIG || {};

  return {
    apiBaseUrl: env.apiBaseUrl || '',
    supabaseUrl: env.supabaseUrl || '',
    supabaseAnonKey: env.supabaseAnonKey || '',
    mediaCdnBaseUrl: env.mediaCdnBaseUrl || ''
  };
}

export function isCloudMode(config = getRuntimeConfig()) {
  return Boolean(config.apiBaseUrl || (config.supabaseUrl && config.supabaseAnonKey));
}
