import { useLocalSearchParams } from "expo-router";

import { FormRecurso } from "@/features/acervo/FormRecurso";

/** Novo registro (?tipo=&topico=) ou edição (?uuid=). */
export default function EditarRecursoScreen() {
  const { uuid, tipo, topico } = useLocalSearchParams<{ uuid?: string; tipo?: string; topico?: string }>();
  return <FormRecurso uuid={uuid} tipo={tipo} topico={topico} />;
}
