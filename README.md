# API compatibility testing

[![Ler em português (PT-BR)](docs/readme-pt-br.svg)](README.pt-BR.md)

A change to the order API can break billing while shipping keeps working. This TypeScript lab sends the same synthetic order, `P-100`, to two consumers across three provider versions. It identifies the exact missing field and shows a backward-compatible fix.

![Compatibility report showing the missing billing field and a successful shipping label across three provider versions](docs/report-en.png)

*Summary of the three CLI runs. Exit code 1 is expected only for the breaking version.*

## Reproduce the change

Use PowerShell from this directory. Install Node.js 22.12 or later in the 22.x series, or Node.js 24+, with npm. The lab starts a temporary HTTP server on a free local port for each run.

```powershell
npm ci
npm run demo:referencia
npm run demo:quebra
$LASTEXITCODE
npm run demo:correcao
npm run build
npm test
```

Run each command separately. After `npm run demo:quebra`, check that `$LASTEXITCODE` is **1** and continue with the correction. The final test command should exit with **0** because the suite explicitly expects the breaking version to fail.

| Provider | Billing (`faturamento`) | Shipping (`expedicao`) | Exit |
|---|---|---|---:|
| `referencia` | 12,345 BRL cents | Cidade Exemplo/CE | 0 |
| `quebra` | Missing `/total_centavos` | Cidade Exemplo/CE | 1 |
| `correcao` | 12,345 BRL cents | Cidade Exemplo/CE | 0 |

## Why only one consumer fails

The [provider](provedor/servidor.ts) initially exposes `total_centavos` as an integer. The breaking version replaces it with a localized string under `total`. The billing function depends on the original type and field name. Shipping can still generate `P-100 · Cidade Exemplo/CE` from the address. The fix preserves the integer and adds `total_formatado`.

The [consumer validators](consumidores/validar.ts) use Ajv to check the fields each function actually reads. The [OpenAPI 3.1 specifications](contratos) document HTTP 200 and 404 responses for each version. A response can satisfy the new provider schema while an existing consumer fails.

## Verification options

- [Vitest](tests/contratos.test.ts) checks all versions, status codes, invalid field types, extra fields and the CLI exit status. Compare output with the [expected strings](dados/exemplo/esperado.json).
- To run the same checks in Docker, use `docker compose build lab`, then `docker compose run --rm lab npm test`. Run `docker compose run --rm lab npm run demo:quebra` to reproduce the failure.
- On a busy computer the subprocess test may exceed five seconds. Retry with `npm test -- --testTimeout=30000`. This only increases the time allowance. The [GitHub workflow](.github/workflows/contratos.yml) runs the build and tests for the project.

---

[**Developer Christian Sousa**](https://christiansousa.dev)
