# IEP Mobile

App do **IEP — Ilustrações, Experiências & Pensamentos** para Android (iOS possível), em
React Native + **Expo SDK 58** + Expo Router + TypeScript. Usa a mesma API do site (`../Back-End`).

Versão mobile do site, com **todas as funcionalidades** adaptadas ao celular:

| Onde | O que faz |
|---|---|
| **Início** | pensamento para refletir (sorteado) + pesquisa no acervo: palavras (sem acento/maiúscula), tipos, "procurar em" e tópico; resultados por tipo com destaque |
| **Ilustrações / Experiências / Pensamentos** | lista do tipo com filtro, tópico (com contagens), ordenação, "carregar mais"; botão **+** para incluir; dica dos 4 fatores |
| **Leitura** | registro inteiro, anterior/próximo, copiar, enviar texto, **PDF** do registro, editar/excluir (com **Desfazer**) |
| **Formulário** | tipo, tópico (Administrador cria tópico novo), título, fonte, conteúdo; aviso ao sair sem salvar |
| **Mais › Tópicos** | contagem por tipo, filtro e ordenação; Administrador cria, renomeia e exclui (movendo os registros) |
| **Mais › Exportar para PDF** | tipos, tópico, organização, capa e quebra de página; o PDF vem da API e abre o compartilhar |
| **Mais › Meu perfil** | foto, dados, senha e sair |
| **Mais › Segurança** (Administrador) | usuários: totais, busca, filtros e cadastro (perfil, ativo, senha), com as proteções do site |
| **Acesso** | login, criar conta, esqueci minha senha, troca de senha provisória, sessão segura e saída no 401 |

O acervo é carregado uma vez e filtrado no aparelho (como no site); gravações atualizam o cache na hora.

## Perfis

| Perfil | No app |
|---|---|
| Visitante | consulta, pesquisa, copia, compartilha e exporta PDF |
| Editor | + inclui registros; altera/exclui só os que cadastrou; tópicos só consulta |
| Administrador | tudo: qualquer registro, tópicos e **Mais › Segurança** (rota protegida por perfil) |

A interface só reflete a permissão; quem autoriza de fato é a API (403).

## Rodar em desenvolvimento

Pré-requisitos: Node 20+, Android SDK, JDK 17 e um emulador ou aparelho com depuração USB.

```bash
npm install
npm run android        # development build (expo run:android) no emulador/aparelho
npm start              # só o servidor Metro (depois do primeiro build)
```

URL da API em `.env` (embutida no app no momento do build):

| Ambiente | EXPO_PUBLIC_API_URL |
|---|---|
| Produção (padrão do `.env`) | `https://ilustracoes-api.tryasp.net` |
| API local no emulador Android | `http://10.0.2.2:5163` em `.env.local` (não versionado) |
| API local em aparelho físico | `http://<IP-do-computador>:5163` em `.env.local` |

> Com a API local (`../Back-End/IEP.Api`, `dotnet run`): no aparelho físico ela precisa escutar na rede
> (ex.: `dotnet run --urls http://0.0.0.0:5163`) e o APK precisa ser gerado com `--permitir-http`.
> `EXPO_PUBLIC_*` vai embutido no app: **nunca** coloque segredos ali.

Usuários de teste (criados pelo `Back-End/database/03-Modelo-Fisico.sql`): `editor@iep.com.br` (Editor) e
`visitante@iep.com.br` (Visitante), além do administrador.

## Qualidade

```bash
npm run lint           # ESLint (eslint-config-expo)
npm run typecheck      # tsc --noEmit
npm test               # Jest (cliente HTTP, sessão, utilitários, permissões)
npm run doctor         # expo-doctor
```

## Gerar o APK

```bash
npm run build:apk                       # prebuild limpo + gradlew assembleRelease
npm run build:apk -- --sem-prebuild     # reaproveita android/ já gerado
npm run build:apk -- --permitir-http    # aceita API em http (SÓ para testes locais)
npm run build:apk -- --com-32-bits      # inclui armeabi-v7a (celulares antigos; APK bem maior)
```

O APK sai em `release/IEP-<versão>.apk`, só para **64 bits** (arm64-v8a), que cobre praticamente
todos os celulares Android desde 2019 (~30 MB; com 32 bits, ~48 MB). O script localiza o JDK 17
(`JAVA_HOME` ou pasta de ferramentas portáteis, ex.: `~/.sgc-tools/jdk-17*`) e o Android SDK
(`ANDROID_HOME`/`%LOCALAPPDATA%\Android\Sdk`), e grava `android/local.properties`.

### Assinatura

A chave de release fica **fora do repositório**: `../Credenciais/keystore.properties` (pasta irmã)
ou o caminho em `IEP_KEYSTORE_PROPERTIES`:

```properties
storeFile=iep-release.keystore
storePassword=...
keyAlias=iep
keyPassword=...
```

Para criar a chave (uma vez; guarde-a com cuidado — sem ela não dá para atualizar o app instalado):

```bash
keytool -genkeypair -v -keystore ../Credenciais/iep-release.keystore -alias iep -keyalg RSA -keysize 2048 -validity 10000
```

Sem o arquivo, o APK é assinado com a chave de **debug** (só para teste). O plugin
`plugins/withReleaseSigning.js` aplica a assinatura no prebuild.

### Nova versão

Incremente `expo.version` e `expo.android.versionCode` no `app.json` e rode `npm run build:apk`.

## Estrutura

```
src/app/        rotas (Expo Router): login, registrar, esqueci-senha, trocar-senha, (app)/(tabs)/[início, 3 tipos, mais],
                (app)/recurso/[uuid] e editar, (app)/topicos, (app)/exportar, (app)/perfil, (app)/seguranca, (app)/usuario/[uuid]
src/core/       cliente HTTP, sessão (SecureStore), configuração, React Query, tema, utilitários (texto, datas, máscaras)
src/features/   auth, perfil (permissões, senha, foto), acervo (busca, listas, leitura, formulário, PDF),
                topicos e usuarios (Segurança)
src/models/     contratos da API
src/shared/     componentes (Txt, Button, TextField, Card, Screen, States, InfiniteList…), hooks, feedback
plugins/        config plugins (assinatura de release, http opcional)
scripts/        build-apk.mjs
```

`android/` e `ios/` são gerados pelo `expo prebuild` e não são versionados. Regras para agentes de IA
e o contrato da API usado estão em `AGENTS.md`.
