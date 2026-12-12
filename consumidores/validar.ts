import Ajv from "ajv";
import financeiro from "../contratos/faturamento.json";
import logistica from "../contratos/expedicao.json";
const ajv = new Ajv({ allErrors: true });
const contratos = {
  faturamento: ajv.compile(financeiro),
  expedicao: ajv.compile(logistica)
};
export type Consumidor = keyof typeof contratos;
type Pedido = {
  id: string;
  moeda: string;
  total_centavos: number;
  entrega: { cidade: string; uf: string };
};
export function consumir(nome: Consumidor, dados: unknown) {
  const validar = contratos[nome];
  if (!validar(dados)) {
    const falhas = validar.errors?.map(e => {
      const caminho =
        (e.instancePath || "") +
        ("missingProperty" in e.params ? "/" + e.params.missingProperty : "");
      const observado = caminho
        .split("/")
        .filter(Boolean)
        .reduce<unknown>(
          (obj, chave) =>
            obj && typeof obj === "object"
              ? (obj as Record<string, unknown>)[chave]
              : undefined,
          dados
        );
      return {
        campo: caminho,
        esperado: e.message,
        observado: observado ?? "ausente"
      };
    });
    return { ok: false, falhas };
  }
  const p = dados as Pedido;
  const valor =
    nome === "faturamento"
      ? p.id + " | " + p.moeda + " " + p.total_centavos + " centavos"
      : p.id + " · " + p.entrega.cidade + "/" + p.entrega.uf;
  return { ok: true, valor };
}
