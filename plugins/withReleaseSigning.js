/**
 * Assinatura de release do Android, configurada no prebuild (android/ é gerado: nunca editar à mão).
 *
 * As credenciais ficam FORA do repositório, num keystore.properties:
 *   - caminho em IEP_KEYSTORE_PROPERTIES; ou
 *   - padrão: ../Credenciais/keystore.properties (pasta irmã do projeto Mobile)
 *
 * keystore.properties:
 *   storeFile=iep-release.keystore      (relativo à pasta do .properties, ou absoluto)
 *   storePassword=...
 *   keyAlias=iep
 *   keyPassword=...
 *
 * Sem o arquivo, o release é assinado com a chave de debug (APK só para teste).
 * Idempotente: a marca MARCA evita aplicar duas vezes.
 */
const path = require('path');
const { withAppBuildGradle } = require('expo/config-plugins');

const MARCA = '// @iep-release-signing';

function caminhoProperties(projectRoot) {
  const p = process.env.IEP_KEYSTORE_PROPERTIES || path.join(projectRoot, '..', 'Credenciais', 'keystore.properties');
  return path.resolve(p).replace(/\\/g, '/');
}

function aplicar(gradle, propsPath) {
  if (gradle.includes(MARCA)) return gradle;

  const carregar = `${MARCA}
def iepKeystorePropsFile = new File("${propsPath}")
def iepKeystoreProps = new Properties()
if (iepKeystorePropsFile.exists()) {
    iepKeystorePropsFile.withInputStream { iepKeystoreProps.load(it) }
}
def iepTemChave = iepKeystorePropsFile.exists() && iepKeystoreProps['storeFile']
`;

  const configRelease = `
        release {
            if (iepTemChave) {
                def arquivo = new File(iepKeystoreProps['storeFile'])
                storeFile arquivo.isAbsolute() ? arquivo : new File(iepKeystorePropsFile.parentFile, iepKeystoreProps['storeFile'])
                storePassword iepKeystoreProps['storePassword']
                keyAlias iepKeystoreProps['keyAlias']
                keyPassword iepKeystoreProps['keyPassword']
            }
        }`;

  let g = gradle.replace(/^(android\s*\{)/m, `${carregar}\n$1`);
  if (g === gradle) throw new Error('withReleaseSigning: bloco "android {" não encontrado em app/build.gradle');

  const antes = g;
  g = g.replace(/(signingConfigs\s*\{)/, `$1${configRelease}`);
  if (g === antes) throw new Error('withReleaseSigning: bloco "signingConfigs {" não encontrado');

  // dentro de buildTypes { release { ... signingConfig signingConfigs.debug } }
  const antes2 = g;
  g = g.replace(
    /(buildTypes\s*\{[\s\S]*?release\s*\{[\s\S]*?)signingConfig\s+signingConfigs\.debug/,
    '$1signingConfig iepTemChave ? signingConfigs.release : signingConfigs.debug',
  );
  if (g === antes2) throw new Error('withReleaseSigning: signingConfig do buildType release não encontrado');
  return g;
}

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    if (cfg.modResults.language !== 'groovy') throw new Error('withReleaseSigning: build.gradle em Groovy esperado');
    cfg.modResults.contents = aplicar(cfg.modResults.contents, caminhoProperties(cfg.modRequest.projectRoot));
    return cfg;
  });
};
module.exports.aplicar = aplicar;
