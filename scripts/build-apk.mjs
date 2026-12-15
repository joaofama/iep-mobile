/**
 * Gera o APK de release em release/IEP-<versão>.apk.
 *
 *   npm run build:apk                         prebuild limpo + assembleRelease
 *   npm run build:apk -- --sem-prebuild       reaproveita a pasta android/ já gerada
 *   npm run build:apk -- --permitir-http      aceita API em http (só para testes locais)
 *   npm run build:apk -- --com-32-bits        inclui armeabi-v7a (celulares antigos; APK ~60% maior)
 *
 * Padrão: só arm64-v8a (64 bits), que cobre praticamente todos os celulares Android desde 2019.
 *
 * Requisitos: JDK 17 (JAVA_HOME ou pasta de ferramentas portáteis) e Android SDK
 * (ANDROID_HOME / ANDROID_SDK_ROOT / %LOCALAPPDATA%\Android\Sdk).
 */
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = new Set(process.argv.slice(2));
const windows = process.platform === 'win32';

function falhar(msg) {
  console.error(`\n✖ ${msg}\n`);
  process.exit(1);
}

function rodar(cmd, cmdArgs, opcoes = {}) {
  console.log(`\n> ${cmd} ${cmdArgs.join(' ')}`);
  const r = spawnSync(cmd, cmdArgs, { stdio: 'inherit', shell: windows, ...opcoes });
  if (r.status !== 0) falhar(`Falhou: ${cmd} ${cmdArgs.join(' ')}`);
}

/** Versão principal do JDK lida do arquivo "release" da instalação. */
function versaoJdk(home) {
  try {
    const m = /JAVA_VERSION="(\d+)/.exec(readFileSync(join(home, 'release'), 'utf8'));
    return m ? Number(m[1]) : null;
  } catch {
    return null;
  }
}

function localizarJdk() {
  const candidatos = [];
  if (process.env.JAVA_HOME) candidatos.push(process.env.JAVA_HOME);
  for (const pasta of [join(homedir(), '.sgc-tools'), join(homedir(), '.iep-tools'), join(raiz, '..', 'ferramentas'), join(homedir(), '.jdks')]) {
    if (!existsSync(pasta)) continue;
    for (const d of readdirSync(pasta)) if (/jdk-?17/i.test(d)) candidatos.push(join(pasta, d));
  }
  candidatos.push('C:/Program Files/Android/Android Studio/jbr');
  return candidatos.find((c) => existsSync(join(c, 'bin', windows ? 'java.exe' : 'java')) && versaoJdk(c) === 17);
}

function localizarSdk() {
  const candidatos = [process.env.ANDROID_HOME, process.env.ANDROID_SDK_ROOT, process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, 'Android', 'Sdk'), join(homedir(), 'Android', 'Sdk')];
  return candidatos.find((c) => c && existsSync(join(c, 'platform-tools')));
}

/** CMake mais recente do SDK (o ninja >= 1.12 dele suporta caminhos longos no Windows). */
function localizarCmake(sdk) {
  const pasta = join(sdk, 'cmake');
  if (!existsSync(pasta)) return null;
  const versoes = readdirSync(pasta).filter((v) => /^\d+\.\d+/.test(v));
  versoes.sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
  return versoes.length ? join(pasta, versoes[0]) : null;
}

const app = JSON.parse(readFileSync(join(raiz, 'app.json'), 'utf8')).expo;
const versao = app.version;

const jdk = localizarJdk();
if (!jdk) falhar('JDK 17 não encontrado. Defina JAVA_HOME apontando para um JDK 17.');
const sdk = localizarSdk();
if (!sdk) falhar('Android SDK não encontrado. Defina ANDROID_HOME (ex.: %LOCALAPPDATA%\\Android\\Sdk).');
console.log(`JDK 17 ......... ${jdk}\nAndroid SDK .... ${sdk}\nVersão ......... ${versao} (versionCode ${app.android?.versionCode})`);

const props = process.env.IEP_KEYSTORE_PROPERTIES || join(raiz, '..', 'Credenciais', 'keystore.properties');
if (!existsSync(props)) {
  console.warn(`\n⚠ Sem keystore (${props}): o APK sai assinado com a chave de DEBUG — use só para teste.`);
}

const env = { ...process.env, JAVA_HOME: jdk, ANDROID_HOME: sdk, ANDROID_SDK_ROOT: sdk, NODE_ENV: 'production' };
env.PATH = `${join(jdk, 'bin')}${windows ? ';' : ':'}${env.PATH}`;
if (args.has('--permitir-http')) {
  env.IEP_PERMITIR_HTTP = '1';
  console.warn('⚠ --permitir-http: o APK aceita API em http (apenas para testes locais).');
}

if (!args.has('--sem-prebuild')) {
  rodar('npx', ['expo', 'prebuild', '--platform', 'android', '--clean', '--no-install'], { cwd: raiz, env });
}

const android = join(raiz, 'android');
if (!existsSync(android)) falhar('Pasta android/ não existe: rode sem --sem-prebuild.');

const barra = (p) => p.replace(/\\/g, '/');
const linhas = [`sdk.dir=${barra(sdk)}`];
const cmake = windows ? localizarCmake(sdk) : null;
if (cmake) linhas.push(`cmake.dir=${barra(cmake)}`);
writeFileSync(join(android, 'local.properties'), `${linhas.join('\n')}\n`);

const arquiteturas = args.has('--com-32-bits') ? 'arm64-v8a,armeabi-v7a' : 'arm64-v8a';
console.log(`Arquiteturas .... ${arquiteturas}`);
rodar(join(android, windows ? 'gradlew.bat' : 'gradlew'), ['assembleRelease', `-PreactNativeArchitectures=${arquiteturas}`], { cwd: android, env });

const gerado = join(android, 'app', 'build', 'outputs', 'apk', 'release', 'app-release.apk');
if (!existsSync(gerado)) falhar(`APK não encontrado em ${gerado}`);
mkdirSync(join(raiz, 'release'), { recursive: true });
const destino = join(raiz, 'release', `IEP-${versao}.apk`);
copyFileSync(gerado, destino);
console.log(`\n✔ APK gerado: ${destino}\n`);
