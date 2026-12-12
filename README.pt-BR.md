# Homologação de APIs

[![Read in English](docs/readme-en.svg)](README.md)

Uma alteração na API de pedidos pode interromper o faturamento enquanto a expedição continua funcionando. Este laboratório em TypeScript envia o mesmo pedido fictício, `P-100`, a dois consumidores em três versões do provedor. A execução aponta o campo ausente e mostra uma correção compatível com os clientes existentes.

![Relatório de compatibilidade com falha de faturamento e etiqueta de expedição válida nas três versões do provedor](docs/report-pt.png)

*Resumo das três execuções da CLI. O código 1 é esperado somente na versão com quebra de contrato.*

## Reproduzir a alteração

Use o PowerShell nesta pasta. Instale Node.js 22.12 ou posterior da série 22.x, ou Node.js 24+, com npm. A cada execução o laboratório abre um servidor HTTP temporário em uma porta local livre.

```powershell
npm ci
npm run demo:referencia
npm run demo:quebra
$LASTEXITCODE
npm run demo:correcao
npm run build
npm test
```

Execute os comandos separadamente. Após `npm run demo:quebra`, confira se `$LASTEXITCODE` vale **1** e prossiga com a correção. O comando final de testes deve sair com código **0** porque a suíte exige que a versão incompatível falhe.

| Provedor | Faturamento | Expedição | Código |
|---|---|---|---:|
| `referencia` | 12.345 centavos de real | Cidade Exemplo/CE | 0 |
| `quebra` | Ausência de `/total_centavos` | Cidade Exemplo/CE | 1 |
| `correcao` | 12.345 centavos de real | Cidade Exemplo/CE | 0 |

## Por que apenas um consumidor falha

O [provedor](provedor/servidor.ts) expõe inicialmente `total_centavos` como inteiro. A versão incompatível substitui o campo pelo texto formatado em `total`. O faturamento depende do nome e do tipo originais. A expedição ainda consegue gerar `P-100 · Cidade Exemplo/CE` pelo endereço. A correção preserva o inteiro e adiciona `total_formatado`.

Os [validadores dos consumidores](consumidores/validar.ts) usam Ajv para conferir os campos lidos por cada função. As [especificações OpenAPI 3.1](contratos) documentam as respostas HTTP 200 e 404 de cada versão. Uma resposta pode respeitar o novo esquema do provedor e ainda causar falha em um consumidor existente.

## Opções de verificação

- O [Vitest](tests/contratos.test.ts) verifica as três versões, códigos HTTP, tipos inválidos, campos extras e o código de saída da CLI. Compare com os [textos esperados](dados/exemplo/esperado.json).
- Para rodar com Docker, execute `docker compose build lab` e depois `docker compose run --rm lab npm test`. Use `docker compose run --rm lab npm run demo:quebra` para reproduzir a falha.
- Em uma máquina sobrecarregada, o teste do processo filho pode ultrapassar cinco segundos. Repita com `npm test -- --testTimeout=30000`. Isso aumenta somente o tempo disponível. O [fluxo do GitHub](.github/workflows/contratos.yml) executa a compilação e os testes do projeto.

---

[**Desenvolvedor Christian Sousa**](https://christiansousa.dev)
