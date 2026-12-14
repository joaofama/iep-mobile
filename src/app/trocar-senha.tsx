import { useAuth } from "@/features/auth/AuthProvider";
import { FormSenha } from "@/features/perfil/FormSenha";
import { Alerta, Button, Card, Screen } from "@/shared/components";
import { confirmar } from "@/shared/feedback";

/**
 * Troca obrigatória da senha provisória (sessao.trocarSenha). Ao concluir, useAlterarSenha
 * zera a marca e os guards liberam o app automaticamente.
 */
export default function TrocarSenhaScreen() {
  const { sair } = useAuth();
  const pedirSaida = async () => {
    if (await confirmar("Sair", "Sair sem definir a nova senha?", "Sair")) await sair();
  };

  return (
    <Screen>
      <Alerta tom="info" texto="Você entrou com uma senha provisória. Defina uma senha pessoal para continuar." />
      <Card>
        <FormSenha tituloBotao="Definir senha" />
      </Card>
      <Button titulo="Sair" icone="log-out-outline" variante="contorno" onPress={() => void pedirSaida()} bloco />
    </Screen>
  );
}
