/**
 * HTTP sem TLS no APK de release — SOMENTE para testar contra a API local (http://...).
 * Só age quando o prebuild roda com IEP_PERMITIR_HTTP=1 (ex.: `npm run build:apk -- --permitir-http`).
 * Em produção a API deve ser https e esta opção fica desligada (padrão do Android).
 */
const { withAndroidManifest } = require('expo/config-plugins');

module.exports = function withCleartextTraffic(config) {
  if (process.env.IEP_PERMITIR_HTTP !== '1') return config;
  return withAndroidManifest(config, (cfg) => {
    const app = cfg.modResults.manifest.application?.[0];
    if (app) app.$['android:usesCleartextTraffic'] = 'true';
    return cfg;
  });
};
