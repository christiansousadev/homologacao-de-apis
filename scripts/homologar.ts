import { iniciar, type Variante } from "../provedor/servidor";
import { consumir, type Consumidor } from "../consumidores/validar";
const variante = process.argv[2] as Variante;
if (!["referencia", "quebra", "correcao"].includes(variante))
  throw Error("Escolha referencia, quebra ou correcao.");
const servidor = await iniciar(variante);
try {
  const r = await fetch(servidor.url + "/pedidos/P-100");
  if (!r.ok) throw Error("Provedor indisponível");
  const dados: unknown = await r.json();
  for (const consumidor of ["faturamento", "expedicao"] as Consumidor[]) {
    const resultado = consumir(consumidor, dados);
    console.log(
      JSON.stringify({ variante, consumidor, ...resultado }, null, 2)
    );
    if (!resultado.ok) process.exitCode = 1;
  }
} finally {
  await servidor.encerrar();
}
