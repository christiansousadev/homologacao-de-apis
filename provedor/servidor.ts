import { createServer } from "node:http";
import { once } from "node:events";
import type { AddressInfo } from "node:net";
import pedido from "../dados/exemplo/pedido.json";

export type Variante = "referencia" | "quebra" | "correcao";
export function resposta(variante: Variante): Record<string, unknown> {
  if (variante === "referencia") return { ...pedido };
  if (variante === "correcao")
    return { ...pedido, total_formatado: "R$ 123,45" };
  const { total_centavos, ...dados } = pedido;
  return {
    ...dados,
    total: (total_centavos / 100).toFixed(2).replace(".", ",")
  };
}
export async function iniciar(variante: Variante) {
  const server = createServer((req, res) => {
    const encontrado = req.method === "GET" && req.url === "/pedidos/P-100";
    res.writeHead(encontrado ? 200 : 404, {
      "Content-Type": "application/json;charset=utf-8"
    });
    res.end(
      JSON.stringify(
        encontrado ? resposta(variante) : { erro: "Pedido inexistente." }
      )
    );
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const porta = (server.address() as AddressInfo).port;
  return {
    url: "http://127.0.0.1:" + porta,
    encerrar: () =>
      new Promise<void>((resolve, reject) => {
        server.close(e => (e ? reject(e) : resolve()));
        server.closeIdleConnections();
      })
  };
}
