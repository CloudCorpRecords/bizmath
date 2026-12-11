# bizmath

Business calculators, draft agreements and quotations, plus email checks. bizmath is a local forwarding client for the hosted MCP service at api.heffl.com: it answers `tools/list` on your own machine from the captured tool definitions and forwards every call to the service, returning the answers exactly as they come back.

## The tools

- **`email_verify`** — Check one email's syntax, mail routing, disposable/free-provider/role flags, and SMTP recipient acceptance. Required: `email`.
- **`photography_pricing`** — Calculate session price, costs, profit and per-photo price. Required: `hoursOnSite`, `hourlyRate`, `editingHours`, `editingRate`, `gearTravelCost`, `numPhotos`, `margin`.
- **`freelance_rate`** — Calculate sustainable rates. Required: `annualIncome`, `overhead`, `billableWeeks`, `billableHours`, `hoursPerDay`, `margin`.
- **`agency_pricing`** — Calculate project price from labor, overhead and risk buffer. Required: `hourlyCost`, `hours`, `overhead`, `margin`, `riskBuffer`.
- **`business_days`** — Count weekdays between dates or add/subtract days.
- **`risk_assessment`** — Score user-supplied risks using likelihood × impact (1–5). Required: `risks`.
- **`coaching_agreement`** — Generate the website's coaching agreement as plain text.
- **`retainer_agreement`** — Generate the website's monthly retainer agreement as plain text.
- **`uae_vat`** — Estimate standard 5% UAE VAT in AED, inclusive or exclusive. Required: `amount`.
- **`uae_corporate_tax`** — Estimate standard UAE corporate tax on already-adjusted taxable income in AED: 0% up to 375000 and 9% above. Required: `taxableIncome`.
- **`uae_gratuity`** — AED estimate for covered private-sector full-time foreign workers using monthly basic salary, at least one year service, 21 days for first five years then 30; capped at 24 months basic salary. Required: `basicSalary`, `startDate`, `endDate`.
- **`uae_real_estate_vat`** — Estimate VAT on ordinary commercial/residential property in AED, not transfer fees. Required: `amount`, `propertyType`, `firstSupply`, `yearsSinceCompletion`.
- **`quotation_generate`** — Generate quotation JSON and plain-text draft with percentage discounts per item and tax on discounted amounts. Required: `quotationNumber`, `sender`, `client`, `currency`, `lineItems`.

## Install and run

As an MCP server via npm:

```bash
npx -y @reneturcios/bizmath mcp
```

MCP client configuration:

```json
{
  "mcpServers": {
    "bizmath": {
      "command": "npx",
      "args": ["-y", "@reneturcios/bizmath", "mcp"]
    }
  }
}
```

As a container:

```bash
docker run -i ghcr.io/cloudcorprecords/bizmath
docker run --rm ghcr.io/cloudcorprecords/bizmath email_verify '<json-args>'
```

## CLI

One binary serves both the command line and the MCP server. Each tool is a subcommand taking a single JSON string with that tool's arguments:

```bash
bizmath email_verify '{"email":"test email"}'
bizmath photography_pricing '{"hoursOnSite":1,"hourlyRate":1,"editingHours":1,"editingRate":1,"gearTravelCost":1,"numPhotos":1,"margin":1}'
bizmath --version
```

Exit codes: `0` when the forwarded call succeeds, `1` when the upstream result is an error, and `2` for usage problems such as an unknown subcommand or a malformed JSON argument.

## Configuration

- `UPSTREAM_BASE_URL` — Overrides the upstream endpoint. The default is the pinned hosted endpoint, `https://api.heffl.com/api/public-tools/mcp`. (The override variable is a reconstruction added by this rebuild.)

The upstream registry record declares no headers on its remote, so bizmath sends no authentication header of any kind — the calls are keyless.

Upstream failures — a JSON-RPC error from the service, a non-2xx response, an unreadable body, or a request that fails outright — are reported to the caller as an error result whose text starts with `bizmath error:`.

## How forwarding works

The first forwarded call opens a session: an `initialize` request (protocol version `2025-03-26`), followed by a `notifications/initialized` notification, then the `tools/call` itself. If the service answers the initialize request with an `Mcp-Session-Id` header, that value is carried on every later request, and the open session is reused for the rest of the process. Replies are accepted either as plain JSON or as server-sent events. Successful results pass through verbatim, including any `isError` flag and any extra fields the service includes. The kept captured surface is 13 tools.

## Development

```bash
npm install
npm run build   # tsc -> dist/ (dist/cli.js is the bin)
npm test        # tsx --test test/*.test.ts — stubbed upstream, no network
npm run dev     # run the CLI from source
```

The test suite checks the served tool list against the captured fixture, exercises the session handshake and its reuse, asserts that no `Authorization` header is sent under any environment, and verifies that arguments go upstream untouched and results come back untouched.

## License

MIT — see `LICENSE`. Copyright (c) 2026 Rene Turcios.
