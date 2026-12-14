/** Envelope de erro da API (GlobalExceptionMiddleware): { status, message, errors[], traceId }. */
export interface ApiErrorBody {
  status: number;
  message: string;
  errors: { field: string | null; message: string }[];
  traceId?: string;
}

/** Mensagens padrão quando o corpo do erro não traz nenhuma. */
const PADRAO: Record<number, string> = {
  400: "Não foi possível concluir a operação.",
  401: "Sua sessão expirou. Entre novamente.",
  403: "Você não tem permissão para esta ação.",
  404: "Registro não encontrado.",
  422: "Verifique os campos informados.",
  429: "Muitas tentativas. Aguarde um instante e tente de novo.",
};
export const MENSAGEM_GENERICA = "Ocorreu um erro inesperado. Tente novamente.";
export const MENSAGEM_SEM_CONEXAO = "Não foi possível conectar à API. Verifique sua conexão e tente novamente.";

export const mensagemPadrao = (status: number) => PADRAO[status] ?? MENSAGEM_GENERICA;

type Bruto = Record<string, unknown>;
const texto = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);

/**
 * Lê o corpo de erro aceitando camelCase e PascalCase, a lista de erros do envelope
 * da API ou o dicionário do ProblemDetails do ASP.NET. Nunca lança: corpo inválido
 * vira um envelope com a mensagem padrão do status.
 */
export function lerErrorResponse(body: unknown, status: number): ApiErrorBody {
  const b: Bruto = body && typeof body === "object" ? (body as Bruto) : {};
  const errosBrutos = b.errors ?? b.Errors;
  let errors: ApiErrorBody["errors"] = [];

  if (Array.isArray(errosBrutos)) {
    errors = errosBrutos
      .filter((e): e is Bruto => !!e && typeof e === "object")
      .map((e) => ({ field: texto(e.field ?? e.Field), message: texto(e.message ?? e.Message) ?? "" }))
      .filter((e) => e.message);
  } else if (errosBrutos && typeof errosBrutos === "object") {
    // ProblemDetails: { errors: { Campo: ["msg"] } }
    errors = Object.entries(errosBrutos as Record<string, unknown>).flatMap(([field, msgs]) =>
      (Array.isArray(msgs) ? msgs : [msgs]).map((m) => ({ field, message: texto(m) ?? "" })).filter((e) => e.message),
    );
  }

  const st = typeof (b.status ?? b.Status) === "number" ? (b.status ?? b.Status) as number : status;
  return {
    status: st,
    message: texto(b.message ?? b.Message ?? b.title ?? b.Title) ?? mensagemPadrao(status),
    errors,
    traceId: texto(b.traceId ?? b.TraceId) ?? undefined,
  };
}

/**
 * Mensagem para o usuário. A API manda um texto genérico em "message" ("Erro de regra
 * de negócio.", "Erro de validação.") e o motivo real na lista "errors": por isso,
 * quando há erros (400/422), usa o primeiro.
 */
export function mensagemDoErro(body: ApiErrorBody): string {
  if ((body.status === 400 || body.status === 422) && body.errors.length) return body.errors[0].message;
  return body.message;
}

/** Erro de resposta da API, com o envelope original e os erros por campo. */
export class ApiError extends Error {
  readonly response: { status: number; body: ApiErrorBody };

  constructor(mensagem: string, status: number, body: ApiErrorBody) {
    super(mensagem);
    this.name = "ApiError";
    this.response = { status, body };
  }

  get status() {
    return this.response.status;
  }

  /** { campo: mensagem } para destacar campos do formulário (nome do campo em camelCase). */
  get campos(): Record<string, string> {
    const r: Record<string, string> = {};
    for (const e of this.response.body.errors) {
      if (!e.field) continue;
      const campo = e.field.charAt(0).toLowerCase() + e.field.slice(1);
      r[campo] ??= e.message;
    }
    return r;
  }
}

/** Texto amigável para qualquer erro: ApiError, falha de rede, Error ou desconhecido. */
export function getErrorMessage(err: unknown, fallback = MENSAGEM_GENERICA): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof TypeError) return MENSAGEM_SEM_CONEXAO;
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}
