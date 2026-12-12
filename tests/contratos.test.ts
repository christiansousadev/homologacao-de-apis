import { describe, it, expect } from "vitest";
import Ajv from "ajv";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { iniciar, resposta, type Variante } from "../provedor/servidor";
import { consumir } from "../consumidores/validar";
import esperado from "../dados/exemplo/esperado.json";

describe("homologação da API", () => {
  for (const v of ["referencia", "quebra", "correcao"] as Variante[])
    it(v, async () => {
      const s = await iniciar(v);
      try {
        const spec = JSON.parse(
          readFileSync(
            new URL("../contratos/openapi-" + v + ".json", import.meta.url),
            "utf8"
          )
        );
        const schemas = spec.paths["/pedidos/{id}"].get.responses;
        const ajv = new Ajv();
        for (const [id, status] of [
          ["P-100", 200],
          ["inexistente", 404]
        ] as const) {
          const r = await fetch(s.url + "/pedidos/" + id);
          const data = await r.json();
          expect(r.status).toBe(status);
          expect(
            ajv.validate(
              schemas[status].content["application/json"].schema,
              data
            )
          ).toBe(true);
          if (status === 200) {
            expect(consumir("faturamento", data).ok).toBe(v !== "quebra");
            if (v !== "quebra")
              expect(consumir("faturamento", data).valor).toBe(
                esperado.faturamento
              );
            expect(consumir("expedicao", data).valor).toBe(esperado.expedicao);
          }
        }
      } finally {
        await s.encerrar();
      }
    });
  it("identifica o consumidor atingido e aceita campos adicionais", () => {
    const ref = resposta("referencia");
    expect(
      consumir("faturamento", { ...ref, total_centavos: "12345" }).falhas?.[0]
        .campo
    ).toBe("/total_centavos");
    expect(
      consumir("expedicao", { ...ref, entrega: { cidade: "A" } }).falhas?.[0]
        .campo
    ).toBe("/entrega/uf");
    expect(consumir("faturamento", { ...ref, novo: true }).ok).toBe(true);
  });
  it("sinaliza falha no código de saída da CLI", () => {
    const r = spawnSync(
      process.execPath,
      ["--import", "tsx", "scripts/homologar.ts", "quebra"],
      { encoding: "utf8" }
    );
    expect(r.status).toBe(1);
    expect(r.stdout).toContain("/total_centavos");
  });
});
