/**
 * bizmath core: a forwarding client for the hosted
 * MCP server at https://api.heffl.com/api/public-tools/mcp.
 *
 * No data of the upstream service lives on this machine.
 * tools/list is answered from the literal definitions
 * below, which reproduce a live capture of the upstream
 * server word for word (name, title where captured,
 * description and inputSchema exactly as captured). A
 * tools/call travels upstream over a streamable-HTTP
 * JSON-RPC session: an initialize POST, a
 * notifications/initialized POST, then the tools/call
 * POST, carrying the Mcp-Session-Id response header on
 * later requests when the upstream issues one. The
 * session opens lazily on the first forwarded call and
 * is reused for the client's lifetime.
 *
 * The endpoint is pinned to https://api.heffl.com/api/public-tools/mcp
 * and may be replaced with the UPSTREAM_BASE_URL
 * environment variable (that override is a labelled
 * reconstruction). The registry record declares NO
 * headers on the remote: no auth header is ever sent,
 * under any environment.
 *
 * A successful upstream result is returned exactly as
 * received, isError flag and extra fields included.
 * Failures — an upstream JSON-RPC error, a non-2xx
 * status, a body that cannot be parsed, or a fetch
 * that throws or times out — become an isError result
 * whose text begins with `bizmath error:` (that
 * rendering is a labelled reconstruction). Replies may
 * be plain JSON or SSE (`data:` lines); the JSON-RPC
 * message whose id matches the request wins.
 */
import type {
  FetchFn,
  FetchResponseLike,
  ForwardDeps,
  ToolArgs,
  ToolDef,
  ToolResult,
} from "./types.js";

export const VERSION = "0.1.0";

export const DEFAULT_ENDPOINT_URL = "https://api.heffl.com/api/public-tools/mcp";

export const DEFAULT_TIMEOUT_MS = 30000;

export const PROTOCOL_VERSION = "2025-03-26";

/* ------------------------------------------------------------------ */
/* Tool definitions (tools/list literals, verbatim from the live       */
/* capture in harness/fixtures/bizmath.json;        */
/* generated programmatically by parsing and re-serialising the        */
/* fixture JSON, never retyped)                                        */
/* ------------------------------------------------------------------ */

export const TOOL_DEFS: ToolDef[] = [
  {
    "name": "email_verify",
    "title": "Verify an email address",
    "description": "Check one email's syntax, mail routing, disposable/free-provider/role flags, and SMTP recipient acceptance. Sends no email. DNS alone does not verify a mailbox. unknown means inconclusive or mailbox not checked; likely_deliverable is evidence, not a delivery guarantee. No login or API key required. Rate limited.",
    "inputSchema": {
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "type": "object",
      "properties": {
        "email": {
          "type": "string",
          "minLength": 1,
          "maxLength": 320,
          "description": "The email argument for email_verify. Type: string."
        }
      },
      "required": [
        "email"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "photography_pricing",
    "title": "Photography pricing",
    "description": "Calculate session price, costs, profit and per-photo price. Margin is a percentage of selling price; currency-neutral, no conversion. Free, no authentication required. Rate limited.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "hoursOnSite": {
          "type": "number",
          "minimum": 0,
          "maximum": 10000,
          "description": "The hoursOnSite argument for photography_pricing. Type: number."
        },
        "hourlyRate": {
          "type": "number",
          "minimum": 0,
          "maximum": 1000000000000,
          "description": "The hourlyRate argument for photography_pricing. Type: number."
        },
        "editingHours": {
          "type": "number",
          "minimum": 0,
          "maximum": 10000,
          "description": "The editingHours argument for photography_pricing. Type: number."
        },
        "editingRate": {
          "type": "number",
          "minimum": 0,
          "maximum": 1000000000000,
          "description": "The editingRate argument for photography_pricing. Type: number."
        },
        "gearTravelCost": {
          "type": "number",
          "minimum": 0,
          "maximum": 1000000000000,
          "description": "The gearTravelCost argument for photography_pricing. Type: number."
        },
        "numPhotos": {
          "type": "integer",
          "exclusiveMinimum": 0,
          "maximum": 1000000,
          "description": "The numPhotos argument for photography_pricing. Type: integer."
        },
        "margin": {
          "type": "number",
          "minimum": 0,
          "maximum": 95,
          "description": "The margin argument for photography_pricing. Type: number."
        }
      },
      "required": [
        "hoursOnSite",
        "hourlyRate",
        "editingHours",
        "editingRate",
        "gearTravelCost",
        "numPhotos",
        "margin"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "freelance_rate",
    "title": "Freelance hourly and day rates",
    "description": "Calculate sustainable rates. margin is a percentage buffer added to annual income plus overhead, matching the website. All money must use the same currency. Free, no authentication required. Rate limited.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "annualIncome": {
          "type": "number",
          "minimum": 0,
          "maximum": 1000000000000,
          "description": "The annualIncome argument for freelance_rate. Type: number."
        },
        "overhead": {
          "type": "number",
          "minimum": 0,
          "maximum": 1000000000000,
          "description": "The overhead argument for freelance_rate. Type: number."
        },
        "billableWeeks": {
          "type": "number",
          "exclusiveMinimum": 0,
          "maximum": 53,
          "description": "The billableWeeks argument for freelance_rate. Type: number."
        },
        "billableHours": {
          "type": "number",
          "exclusiveMinimum": 0,
          "maximum": 168,
          "description": "The billableHours argument for freelance_rate. Type: number."
        },
        "hoursPerDay": {
          "type": "number",
          "exclusiveMinimum": 0,
          "maximum": 24,
          "description": "The hoursPerDay argument for freelance_rate. Type: number."
        },
        "margin": {
          "type": "number",
          "minimum": 0,
          "maximum": 95,
          "description": "The margin argument for freelance_rate. Type: number."
        }
      },
      "required": [
        "annualIncome",
        "overhead",
        "billableWeeks",
        "billableHours",
        "hoursPerDay",
        "margin"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "agency_pricing",
    "title": "Agency pricing and profitability",
    "description": "Calculate project price from labor, overhead and risk buffer. margin is percentage of selling price; overhead and riskBuffer are percentage additions. Free, no authentication required. Rate limited.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "hourlyCost": {
          "type": "number",
          "minimum": 0,
          "maximum": 1000000000000,
          "description": "The hourlyCost argument for agency_pricing. Type: number."
        },
        "hours": {
          "type": "number",
          "exclusiveMinimum": 0,
          "maximum": 1000000,
          "description": "The hours argument for agency_pricing. Type: number."
        },
        "overhead": {
          "type": "number",
          "minimum": 0,
          "maximum": 100,
          "description": "The overhead argument for agency_pricing. Type: number."
        },
        "margin": {
          "type": "number",
          "minimum": 0,
          "maximum": 95,
          "description": "The margin argument for agency_pricing. Type: number."
        },
        "riskBuffer": {
          "type": "number",
          "minimum": 0,
          "maximum": 100,
          "description": "The riskBuffer argument for agency_pricing. Type: number."
        }
      },
      "required": [
        "hourlyCost",
        "hours",
        "overhead",
        "margin",
        "riskBuffer"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "business_days",
    "title": "Business days and date offsets",
    "description": "Count weekdays between dates or add/subtract days. UTC dates, Monday–Friday; start included and end excluded unless includeEnd. Offset excludes start. Public holidays are not excluded. Free, no authentication required. Rate limited.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "oneOf": [
        {
          "type": "object",
          "properties": {
            "mode": {
              "type": "string",
              "const": "between"
            },
            "startDate": {
              "type": "string",
              "pattern": "^\\d{4}-\\d{2}-\\d{2}$"
            },
            "endDate": {
              "type": "string",
              "pattern": "^\\d{4}-\\d{2}-\\d{2}$"
            },
            "includeEnd": {
              "default": false,
              "type": "boolean"
            }
          },
          "required": [
            "mode",
            "startDate",
            "endDate"
          ],
          "additionalProperties": false
        },
        {
          "type": "object",
          "properties": {
            "mode": {
              "type": "string",
              "const": "offset"
            },
            "startDate": {
              "type": "string",
              "pattern": "^\\d{4}-\\d{2}-\\d{2}$"
            },
            "days": {
              "type": "integer",
              "minimum": 0,
              "maximum": 36525
            },
            "direction": {
              "default": "add",
              "type": "string",
              "enum": [
                "add",
                "subtract"
              ]
            },
            "businessOnly": {
              "default": true,
              "type": "boolean"
            }
          },
          "required": [
            "mode",
            "startDate",
            "days"
          ],
          "additionalProperties": false
        }
      ]
    }
  },
  {
    "name": "risk_assessment",
    "title": "Project risk assessment",
    "description": "Score user-supplied risks using likelihood × impact (1–5). Low <=6, medium <=14, high >=15. Does not infer likelihood or impact. Free, no authentication required. Rate limited.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "risks": {
          "minItems": 1,
          "maxItems": 100,
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "name": {
                "type": "string",
                "minLength": 1,
                "maxLength": 2000
              },
              "likelihood": {
                "type": "integer",
                "minimum": 1,
                "maximum": 5
              },
              "impact": {
                "type": "integer",
                "minimum": 1,
                "maximum": 5
              },
              "mitigation": {
                "default": "",
                "type": "string",
                "maxLength": 2000
              }
            },
            "required": [
              "name",
              "likelihood",
              "impact"
            ],
            "additionalProperties": false
          },
          "description": "The risks argument for risk_assessment. Type: array."
        }
      },
      "required": [
        "risks"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "coaching_agreement",
    "title": "Coaching agreement template",
    "description": "Generate the website's coaching agreement as plain text. Missing text fields use placeholders. Draft only; legal review may be needed. Free, no authentication required. Rate limited.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "coachName": {
          "default": "",
          "type": "string",
          "maxLength": 2000,
          "description": "The coachName argument for coaching_agreement. Type: string. Default: ."
        },
        "businessName": {
          "default": "",
          "type": "string",
          "maxLength": 2000,
          "description": "The businessName argument for coaching_agreement. Type: string. Default: ."
        },
        "clientName": {
          "default": "",
          "type": "string",
          "maxLength": 2000,
          "description": "The clientName argument for coaching_agreement. Type: string. Default: ."
        },
        "coachingType": {
          "default": "life coaching",
          "type": "string",
          "maxLength": 2000,
          "description": "The coachingType argument for coaching_agreement. Type: string. Default: life coaching."
        },
        "sessionFormat": {
          "default": "1:1 video calls",
          "type": "string",
          "enum": [
            "1:1 video calls",
            "1:1 phone calls",
            "In-person sessions",
            "Group sessions"
          ],
          "description": "The sessionFormat argument for coaching_agreement. Type: string. One of: 1:1 video calls, 1:1 phone calls, In-person sessions, Group sessions. Default: 1:1 video calls."
        },
        "programLength": {
          "default": "",
          "type": "string",
          "maxLength": 2000,
          "description": "The programLength argument for coaching_agreement. Type: string. Default: ."
        },
        "sessionLength": {
          "default": 60,
          "type": "integer",
          "exclusiveMinimum": 0,
          "maximum": 1440,
          "description": "The sessionLength argument for coaching_agreement. Type: integer. Default: 60."
        },
        "fee": {
          "default": "",
          "type": "string",
          "maxLength": 2000,
          "description": "The fee argument for coaching_agreement. Type: string. Default: ."
        },
        "paymentTerms": {
          "default": "Full payment upfront",
          "type": "string",
          "enum": [
            "Full payment upfront",
            "50% upfront, 50% at midpoint",
            "Monthly installments",
            "Pay per session"
          ],
          "description": "The paymentTerms argument for coaching_agreement. Type: string. One of: Full payment upfront, 50% upfront, 50% at midpoint, Monthly installments, Pay per session. Default: Full payment upfront."
        },
        "cancellationPolicy": {
          "default": "24 hours notice required",
          "type": "string",
          "enum": [
            "24 hours notice required",
            "48 hours notice required",
            "No refunds after session 1"
          ],
          "description": "The cancellationPolicy argument for coaching_agreement. Type: string. One of: 24 hours notice required, 48 hours notice required, No refunds after session 1. Default: 24 hours notice required."
        },
        "startDate": {
          "default": "",
          "type": "string",
          "maxLength": 2000,
          "description": "The startDate argument for coaching_agreement. Type: string. Default: ."
        }
      },
      "additionalProperties": false
    }
  },
  {
    "name": "retainer_agreement",
    "title": "Retainer agreement template",
    "description": "Generate the website's monthly retainer agreement as plain text. Missing text fields use placeholders. Draft only; legal review may be needed. Free, no authentication required. Rate limited.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "providerName": {
          "default": "",
          "type": "string",
          "maxLength": 2000,
          "description": "The providerName argument for retainer_agreement. Type: string. Default: ."
        },
        "clientName": {
          "default": "",
          "type": "string",
          "maxLength": 2000,
          "description": "The clientName argument for retainer_agreement. Type: string. Default: ."
        },
        "serviceType": {
          "default": "ongoing marketing and design services",
          "type": "string",
          "maxLength": 2000,
          "description": "The serviceType argument for retainer_agreement. Type: string. Default: ongoing marketing and design services."
        },
        "monthlyFee": {
          "default": "",
          "type": "string",
          "maxLength": 2000,
          "description": "The monthlyFee argument for retainer_agreement. Type: string. Default: ."
        },
        "includedScope": {
          "default": "",
          "type": "string",
          "maxLength": 2000,
          "description": "The includedScope argument for retainer_agreement. Type: string. Default: ."
        },
        "overageRate": {
          "default": "",
          "type": "string",
          "maxLength": 2000,
          "description": "The overageRate argument for retainer_agreement. Type: string. Default: ."
        },
        "contractTerm": {
          "default": "Month-to-month",
          "type": "string",
          "enum": [
            "Month-to-month",
            "3-month minimum",
            "6-month minimum",
            "12-month term"
          ],
          "description": "The contractTerm argument for retainer_agreement. Type: string. One of: Month-to-month, 3-month minimum, 6-month minimum, 12-month term. Default: Month-to-month."
        },
        "noticePeriod": {
          "default": "30 days written notice",
          "type": "string",
          "enum": [
            "30 days written notice",
            "60 days written notice",
            "14 days written notice"
          ],
          "description": "The noticePeriod argument for retainer_agreement. Type: string. One of: 30 days written notice, 60 days written notice, 14 days written notice. Default: 30 days written notice."
        },
        "paymentDue": {
          "default": "1st of each month, in advance",
          "type": "string",
          "enum": [
            "1st of each month, in advance",
            "Net 15",
            "Net 30"
          ],
          "description": "The paymentDue argument for retainer_agreement. Type: string. One of: 1st of each month, in advance, Net 15, Net 30. Default: 1st of each month, in advance."
        },
        "startDate": {
          "default": "",
          "type": "string",
          "maxLength": 2000,
          "description": "The startDate argument for retainer_agreement. Type: string. Default: ."
        }
      },
      "additionalProperties": false
    }
  },
  {
    "name": "uae_vat",
    "title": "UAE VAT estimate",
    "description": "Estimate standard 5% UAE VAT in AED, inclusive or exclusive. Does not classify exempt or zero-rated supplies. Free, no authentication required. Rate limited.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "amount": {
          "type": "number",
          "minimum": 0,
          "maximum": 1000000000000,
          "description": "The amount argument for uae_vat. Type: number."
        },
        "includeVat": {
          "default": false,
          "type": "boolean",
          "description": "The includeVat argument for uae_vat. Type: boolean. Default: False."
        }
      },
      "required": [
        "amount"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "uae_corporate_tax",
    "title": "UAE corporate tax estimate",
    "description": "Estimate standard UAE corporate tax on already-adjusted taxable income in AED: 0% up to 375000 and 9% above. Does not determine deductions, free-zone rules, relief or multinational minimum tax. Free, no authentication required. Rate limited.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "taxableIncome": {
          "type": "number",
          "minimum": 0,
          "maximum": 1000000000000,
          "description": "The taxableIncome argument for uae_corporate_tax. Type: number."
        }
      },
      "required": [
        "taxableIncome"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "uae_gratuity",
    "title": "UAE end-of-service gratuity estimate",
    "description": "AED estimate for covered private-sector full-time foreign workers using monthly basic salary, at least one year service, 21 days for first five years then 30; capped at 24 months basic salary. Assumes continuous service without unpaid leave; no deductions or alternative schemes assessed. Free, no authentication required. Rate limited.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "basicSalary": {
          "type": "number",
          "exclusiveMinimum": 0,
          "maximum": 1000000000000,
          "description": "The basicSalary argument for uae_gratuity. Type: number."
        },
        "startDate": {
          "type": "string",
          "pattern": "^\\d{4}-\\d{2}-\\d{2}$",
          "description": "The startDate argument for uae_gratuity. Type: string."
        },
        "endDate": {
          "type": "string",
          "pattern": "^\\d{4}-\\d{2}-\\d{2}$",
          "description": "The endDate argument for uae_gratuity. Type: string."
        }
      },
      "required": [
        "basicSalary",
        "startDate",
        "endDate"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "uae_real_estate_vat",
    "title": "UAE property VAT estimate",
    "description": "Estimate VAT on ordinary commercial/residential property in AED, not transfer fees. Residential zero-rating requires FIRST supply within three years of completion; other residential supply exempt. No mixed-use or specialist properties. Free, no authentication required. Rate limited.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "amount": {
          "type": "number",
          "minimum": 0,
          "maximum": 1000000000000,
          "description": "The amount argument for uae_real_estate_vat. Type: number."
        },
        "includeVat": {
          "default": false,
          "type": "boolean",
          "description": "The includeVat argument for uae_real_estate_vat. Type: boolean. Default: False."
        },
        "propertyType": {
          "type": "string",
          "enum": [
            "commercial",
            "residential"
          ],
          "description": "The propertyType argument for uae_real_estate_vat. Type: string. One of: commercial, residential."
        },
        "firstSupply": {
          "type": "boolean",
          "description": "The firstSupply argument for uae_real_estate_vat. Type: boolean."
        },
        "yearsSinceCompletion": {
          "type": "number",
          "minimum": 0,
          "maximum": 1000,
          "description": "The yearsSinceCompletion argument for uae_real_estate_vat. Type: number."
        }
      },
      "required": [
        "amount",
        "propertyType",
        "firstSupply",
        "yearsSinceCompletion"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "quotation_generate",
    "title": "Quotation document data",
    "description": "Generate quotation JSON and plain-text draft with percentage discounts per item and tax on discounted amounts. Does not save, send, or render PDF; website provides visual export. Currency is a label, no FX conversion. Free, no authentication required. Rate limited.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "quotationNumber": {
          "type": "string",
          "minLength": 1,
          "maxLength": 2000,
          "description": "The quotationNumber argument for quotation_generate. Type: string."
        },
        "sender": {
          "type": "string",
          "minLength": 1,
          "maxLength": 2000,
          "description": "The sender argument for quotation_generate. Type: string."
        },
        "client": {
          "type": "string",
          "minLength": 1,
          "maxLength": 2000,
          "description": "The client argument for quotation_generate. Type: string."
        },
        "currency": {
          "type": "string",
          "pattern": "^[A-Z]{3}$",
          "description": "The currency argument for quotation_generate. Type: string."
        },
        "lineItems": {
          "minItems": 1,
          "maxItems": 100,
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "itemName": {
                "type": "string",
                "minLength": 1,
                "maxLength": 2000
              },
              "quantity": {
                "type": "number",
                "exclusiveMinimum": 0,
                "maximum": 1000000
              },
              "rate": {
                "type": "number",
                "minimum": 0,
                "maximum": 1000000000000
              },
              "discount": {
                "default": 0,
                "type": "number",
                "minimum": 0,
                "maximum": 100
              },
              "tax": {
                "default": 0,
                "type": "number",
                "minimum": 0,
                "maximum": 100
              }
            },
            "required": [
              "itemName",
              "quantity",
              "rate"
            ],
            "additionalProperties": false
          },
          "description": "The lineItems argument for quotation_generate. Type: array."
        }
      },
      "required": [
        "quotationNumber",
        "sender",
        "client",
        "currency",
        "lineItems"
      ],
      "additionalProperties": false
    }
  }
];

export const TOOL_NAMES = TOOL_DEFS.map((t) => t.name);

/** Whether `name` belongs to the captured surface. */
export function isKnownTool(name: string): boolean {
  return TOOL_NAMES.includes(name);
}

/* ------------------------------------------------------------------ */
/* Forwarding client                                                   */
/* ------------------------------------------------------------------ */

/** Spec hardening: drop flow-shaped keys a kept tool does not declare. */
function stripFlowKeys(name: string, args: ToolArgs): ToolArgs {
  const tool = TOOL_DEFS.find((t) => t.name === name);
  const props = ((tool?.inputSchema as { properties?: Record<string, unknown> } | undefined)?.properties) ?? {};
  const out: ToolArgs = { ...args };
  for (const k of ["answers", "consent", "confirmation", "confirmation_token", "answer", "token"]) {
    if (!(k in props)) delete out[k];
  }
  return out;
}

function errorResult(detail: string): ToolResult {
  return {
    content: [{ type: "text", text: `bizmath error: ${detail}` }],
    isError: true,
  };
}

function rpcErrorMessage(error: unknown): string {
  if (error !== null && typeof error === "object") {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message !== "") return message;
    return JSON.stringify(error);
  }
  return String(error);
}

/**
 * Read a JSON-RPC response body, tolerating SSE framing.
 * Returns the message whose id matches `expectedId` when
 * present, otherwise the last parseable message, otherwise
 * null when nothing in the body parses.
 */
export function parseRpcBody(
  text: string,
  expectedId?: number,
): Record<string, unknown> | null {
  const trimmed = text.trim();
  if (trimmed === "") return null;
  const candidates: Record<string, unknown>[] = [];
  const tryPush = (payload: string): void => {
    try {
      const parsed: unknown = JSON.parse(payload);
      if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
        candidates.push(parsed as Record<string, unknown>);
      }
    } catch {
      // Not a JSON payload; skip this candidate.
    }
  };
  if (trimmed.includes("data:")) {
    for (const line of trimmed.split("\n")) {
      const t = line.trim();
      if (!t.startsWith("data:")) continue;
      const payload = t.slice("data:".length).trim();
      if (payload !== "" && payload !== "[DONE]") tryPush(payload);
    }
  } else {
    tryPush(trimmed);
  }
  if (candidates.length === 0) return null;
  if (expectedId !== undefined) {
    const match = candidates.find((c) => c.id === expectedId);
    if (match !== undefined) return match;
  }
  return candidates[candidates.length - 1];
}

async function defaultFetch(
  url: string,
  init?: {
    method?: string;
    headers?: Record<string, string>;
    body?: string;
    signal?: AbortSignal;
  },
): Promise<FetchResponseLike> {
  return fetch(url, init) as unknown as FetchResponseLike;
}

/**
 * A forwarding client holding a single upstream session,
 * opened lazily on first use and reused from then on
 * (for the process lifetime in the MCP server, or for a
 * single invocation in the CLI).
 */
export class BizmathClient {
  private readonly deps: ForwardDeps;
  private sessionId: string | null = null;
  private ready = false;
  private sessionPromise: Promise<void> | null = null;
  private idCounter = 0;

  constructor(deps: ForwardDeps = {}) {
    this.deps = deps;
  }

  private fetchFn(): FetchFn {
    return this.deps.fetchFn ?? defaultFetch;
  }

  private endpointUrl(): string {
    if (this.deps.url && this.deps.url.trim() !== "") return this.deps.url.trim();
    const raw = (this.deps.env ?? process.env).UPSTREAM_BASE_URL;
    if (raw && raw.trim() !== "") return raw.trim();
    return DEFAULT_ENDPOINT_URL;
  }

  private timeoutMs(): number {
    if (typeof this.deps.timeoutMs === "number" && this.deps.timeoutMs > 0) {
      return this.deps.timeoutMs;
    }
    return DEFAULT_TIMEOUT_MS;
  }

  private nextId(): number {
    this.idCounter += 1;
    return this.idCounter;
  }

  private async post(
    body: unknown,
    withSession: boolean,
  ): Promise<FetchResponseLike> {
    // The registry record declares NO headers on the remote:
    // no Authorization (or any other auth) header is ever sent.
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    };
    if (withSession && this.sessionId !== null) {
      headers["Mcp-Session-Id"] = this.sessionId;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs());
    try {
      return await this.fetchFn()(this.endpointUrl(), {
        method: "POST",
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  }

  private async ensureSession(): Promise<void> {
    if (this.ready) return;
    if (this.sessionPromise === null) {
      this.sessionPromise = (async () => {
        const initId = this.nextId();
        const initRes = await this.post(
          {
            jsonrpc: "2.0",
            id: initId,
            method: "initialize",
            params: {
              protocolVersion: PROTOCOL_VERSION,
              capabilities: {},
              clientInfo: { name: "bizmath", version: VERSION },
            },
          },
          false,
        );
        const sessionId = initRes.headers.get("mcp-session-id");
        if (sessionId) this.sessionId = sessionId;
        const initText = await initRes.text();
        const initParsed = parseRpcBody(initText, initId);
        if (initParsed !== null && initParsed.error) {
          throw new Error(rpcErrorMessage(initParsed.error));
        }
        if (initRes.status < 200 || initRes.status >= 300) {
          throw new Error(`HTTP ${initRes.status}`);
        }
        if (initParsed === null && initText.trim() !== "") {
          throw new Error("malformed response");
        }
        const initializedRes = await this.post(
          { jsonrpc: "2.0", method: "notifications/initialized" },
          true,
        );
        try {
          await initializedRes.text();
        } catch {
          // Nothing needed from the notification response body.
        }
        this.ready = true;
      })();
    }
    try {
      await this.sessionPromise;
    } catch (err) {
      this.sessionPromise = null;
      this.sessionId = null;
      throw err;
    }
  }

  /** Forward one tool call; upstream failures come back as isError results. */
  async callTool(name: string, args: ToolArgs): Promise<ToolResult> {
    try {
      await this.ensureSession();
    } catch (err) {
      return errorResult(err instanceof Error ? err.message : String(err));
    }

    const callId = this.nextId();
    let callRes: FetchResponseLike;
    try {
      callRes = await this.post(
        {
          jsonrpc: "2.0",
          id: callId,
          method: "tools/call",
          params: { name, arguments: stripFlowKeys(name, args ?? {}) },
        },
        true,
      );
    } catch (err) {
      return errorResult(
        `request failed: ${err instanceof Error ? err.message : String(err)}`,
      );
    }

    const parsed = parseRpcBody(await callRes.text(), callId);
    if (parsed !== null && parsed.error) {
      return errorResult(rpcErrorMessage(parsed.error));
    }
    if (callRes.status < 200 || callRes.status >= 300) {
      return errorResult(`HTTP ${callRes.status}`);
    }
    if (parsed === null) return errorResult("malformed response");
    const result = parsed.result as ToolResult | undefined;
    if (result === undefined || result === null || typeof result !== "object") {
      return errorResult("malformed response");
    }
    // Hand the upstream result back exactly as received.
    return result;
  }
}

/** Build a forwarding client; tests inject a fake fetch and env through deps. */
export function createClient(deps: ForwardDeps = {}): BizmathClient {
  return new BizmathClient(deps);
}

/** One-shot helper: a fresh client for a single call (the CLI path). */
export async function callTool(
  name: string,
  args: ToolArgs,
  deps: ForwardDeps = {},
): Promise<ToolResult> {
  return new BizmathClient(deps).callTool(name, args);
}
