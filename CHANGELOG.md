# Changelog

## 0.1.0 (2026-12-10)

- First release: a forwarding client for the hosted com.heffl/free-tools MCP server (v1.1.0). All captured tools are answered locally for tools/list, and every tools/call is forwarded upstream over a streamable-HTTP JSON-RPC session (initialize, notifications/initialized, tools/call, honouring the Mcp-Session-Id header when the upstream issues one).
- Tools: `email_verify`, `photography_pricing`, `freelance_rate`, `agency_pricing`, `business_days`, `risk_assessment`, `coaching_agreement`, `retainer_agreement`, `uae_vat`, `uae_corporate_tax`, `uae_gratuity`, `uae_real_estate_vat`, `quotation_generate` — the kept captured surface, 13 tools.
- Upstream results pass through verbatim, including the isError flag; upstream failures surface as `bizmath error:` text results.
- One bin serves the CLI (one subcommand per tool, plus `--version`) and the stdio MCP server (`mcp` subcommand). The registry record declares no headers on the remote, so no auth header is ever sent.
