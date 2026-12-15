import { useLocalSearchParams } from "expo-router";

import { PaginaTopico } from "@/features/topicos/PaginaTopico";

export default function TopicoScreen() {
  const { uuid } = useLocalSearchParams<{ uuid: string }>();
  return <PaginaTopico uuid={uuid} />;
}
