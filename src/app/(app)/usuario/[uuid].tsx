import { useLocalSearchParams } from "expo-router";

import { FormUsuario } from "@/features/usuarios/FormUsuario";

/** Criar (uuid = "novo") ou editar usuário (somente Administrador). */
export default function UsuarioScreen() {
  const { uuid } = useLocalSearchParams<{ uuid: string }>();
  return <FormUsuario uuid={uuid} />;
}
