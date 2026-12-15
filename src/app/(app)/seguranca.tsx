import { ListaUsuarios } from "@/features/usuarios/ListaUsuarios";

/** Segurança › Usuários (somente Administrador: rota protegida em (app)/_layout e 403 na API). */
export default function SegurancaScreen() {
  return <ListaUsuarios />;
}
