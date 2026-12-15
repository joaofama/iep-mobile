import { useLocalSearchParams } from "expo-router";

import { Leitura } from "@/features/acervo/Leitura";

export default function LeituraScreen() {
  const { uuid } = useLocalSearchParams<{ uuid: string }>();
  return <Leitura uuid={uuid} />;
}
