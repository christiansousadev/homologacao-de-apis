# Homologação de APIs

Dois consumidores consultam o mesmo pedido P-100: faturamento espera centavos inteiros e expedição precisa do endereço. O laboratório mostra como uma alteração publicada pelo provedor afeta consumidores diferentes.

## Demonstração local

Com Node.js 22.12 ou superior da série 22 (ou Node.js 24+) e npm:

```powershell
npm ci
npm run demo:referencia
npm run demo:quebra
$LASTEXITCODE
npm run demo:correcao
npm run build
npm test
```

A quebra retorna código **1** de propósito e identifica o campo `/total_centavos` ausente para faturamento. Expedição continua gerando a etiqueta `P-100 · Cidade Exemplo/CE`. A correção preserva a representação anterior e adiciona o texto formatado. O comando de testes retorna zero ao verificar esse comportamento.

| Variante | Linha financeira | Etiqueta | Código |
|---|---|---|---:|
| Referência | BRL 12345 centavos | Cidade Exemplo/CE | 0 |
| Quebra | Campo obrigatório ausente | Cidade Exemplo/CE | 1 |
| Correção | BRL 12345 centavos | Cidade Exemplo/CE | 0 |

Uma alternativa local com Docker é `docker compose build lab`, seguida de `docker compose run --rm lab npm test` ou `docker compose run --rm lab npm run demo:quebra`.

## Estrutura

Os arquivos OpenAPI 3.1 em `contratos/` documentam o HTTP 200 e 404 das três versões. Os contratos dos consumidores só exigem os campos lidos pelas suas funções. Cada execução inicia um servidor HTTP em porta local livre e o encerra ao terminar. As saídas esperadas ficam em `dados/exemplo/`. O workflow do GitHub reproduz a compilação e os testes locais.
