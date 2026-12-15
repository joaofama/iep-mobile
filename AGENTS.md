# AGENTS.md — IEP Mobile

App Android (iOS possível) em React Native + Expo (SDK 58) + Expo Router + TypeScript strict.
Consome a API do IEP (`../Back-End`, JWT Bearer). É a versão mobile do site, com as mesmas funcionalidades
(acervo, tópicos, PDF, perfil, Segurança). Módulos novos entram em `src/features/<modulo>/` no mesmo padrão.

## Expo muda a cada SDK — não confie na memória

1. Leia a major de `expo` no `package.json` (hoje 58).
2. Consulte a doc versionada: `https://docs.expo.dev/versions/v58.0.0/` e `https://docs.expo.dev/llms.txt`
   (acrescente `.md` à URL de qualquer página para a versão em Markdown).

## Comandos

```bash
npx expo install <pacote>   # SEMPRE (versões compatíveis com o SDK); dev: npx expo install <pacote> -- --save-dev
npm run lint                # expo lint
npm run typecheck           # tsc --noEmit
npm test                    # jest
npm run doctor              # expo-doctor
```

**Rode `npm run lint`, `npm run typecheck` e `npm test` antes de concluir qualquer tarefa.**

## Regras

- Rotas **só** em `src/app/` (cada arquivo é uma tela; `_layout.tsx` define navegadores). Código que não é rota fica fora.
- Camadas: `app → features, shared, core, models`; `features → core, shared, models`; `shared → core`;
  `core → models`. `core` nunca importa `features`/`shared` (o 401 chega ao AuthProvider pelo callback
  `definirAoExpirarSessao`).
- Nenhuma tela chama `fetch`: tudo passa por `api()` em `src/core/api/client.ts`, via services
  (`authService`, `perfilService`, `<modulo>Service`) e hooks React Query.
- Contratos da API em `src/models/` (espelho do back-end). Sem `any`.
- Cores **só** dos tokens do tema (`useTheme()`); nada de cor fixa em componente.
- Permissões (`usePermissoes`) só escondem/desabilitam ações: a autorização real é da API (403).
- Token só no SecureStore + memória; nunca em AsyncStorage, logs ou URL. Nada de segredo em `EXPO_PUBLIC_*`.
- `android/` e `ios/` são **gerados** (`expo prebuild`): configure por `app.json` e `plugins/`.
- Lib com código nativo nova → novo development build (`npm run android`).

## Contrato da API usado (ajuste aqui se a API mudar)

| Ação | Endpoint |
|---|---|
| Login | `POST /api/auth/login` → `{ token, expiresIn (s), uuid, nome, perfil, trocarSenha? }` |
| Esqueci a senha | `POST /api/auth/recuperar-senha` `{ email }` → 204 (senha temporária por e-mail) |
| Meu perfil | `GET /api/usuarios/perfil` |
| Alterar nome/e-mail | `PUT /api/usuarios` `{ nome, email }` |
| Alterar senha | `PUT /api/usuarios/senha` `{ senhaAtual, novaSenha }` |
| Foto do perfil | `POST /api/usuarios/perfil/foto` (multipart, campo `Foto`) |
| Criar conta | `POST /api/auth/registrar` `{ nome, email, senha }` |
| Acervo | `GET /api/recursos` e `GET /api/topicos` (todas as páginas, filtrado no aparelho) |
| Registros | `POST/PUT/DELETE /api/recursos[/{uuid}]` (Editor: só os seus) |
| Tópicos | `POST/PUT/DELETE /api/topicos[/{uuid}]?moverPara=` (Administrador) |
| PDF | `GET /api/recursos/{uuid}/pdf` e `GET /api/recursos/exportar/pdf?tipos&topico&ordem&capa&quebraPagina` |
| Usuários | `GET /api/usuarios/gestao`, `POST /api/usuarios`, `PUT/DELETE /api/usuarios/{uuid}` (Administrador) |

Erros: `{ status, message, errors: [{ field, message }], traceId }`. Em 400/422 a mensagem útil está em
`errors[0]` (o `message` é genérico) — tratado em `core/utils/errors.ts`.
Perfis pelo nome: `Administrador`, `Editor`, `Visitante`. Senha: mínimo de 8 caracteres.
