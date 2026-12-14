import { EmptyState, Screen } from "@/shared/components";

/**
 * Segurança › Usuários (somente Administrador). A rota já é protegida por perfil em
 * (app)/_layout.tsx; a API também recusa (403) os demais perfis.
 */
export default function SegurancaScreen() {
  return (
    <Screen>
      <EmptyState icone="shield-checkmark-outline" titulo="Segurança" texto="A gestão de usuários chega aqui em um próximo módulo." />
    </Screen>
  );
}
