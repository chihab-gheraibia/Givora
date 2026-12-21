const errorResponse = {
  description: "Typed error envelope",
  content: {
    "application/json": {
      schema: { $ref: "#/components/schemas/Error" },
    },
  },
};

export const openApiDocument = {
  openapi: "3.1.0",
  info: {
    title: "Givora API",
    version: "0.8.0",
    description:
      "Typed route handlers, consistent envelopes, validation, rate limits and idempotency. Campaign reads use PostgreSQL when DATABASE_URL is set, otherwise an illustrative dataset. Organisation intake is a process-local preview; donation creation is simulated until payment rails connect in Work 17.",
  },
  servers: [
    {
      url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
      description: "Givora",
    },
  ],
  tags: [
    { name: "System", description: "Health and specification" },
    { name: "Campaigns", description: "Public read-only campaign data" },
    { name: "Donations", description: "Gift creation (simulated)" },
    { name: "Organisations", description: "Verification intake and status" },
  ],
  paths: {
    "/api/health": {
      get: {
        tags: ["System"],
        summary: "Liveness and integration status",
        responses: {
          "200": { description: "Service is up" },
          "429": errorResponse,
        },
      },
    },
    "/api/openapi.json": {
      get: {
        tags: ["System"],
        summary: "This OpenAPI document",
        responses: { "200": { description: "OpenAPI 3.1 document" } },
      },
    },
    "/api/campaigns": {
      get: {
        tags: ["Campaigns"],
        summary: "Search, filter, sort and paginate campaigns",
        parameters: [
          { name: "q", in: "query", schema: { type: "string", maxLength: 120 } },
          { name: "tag", in: "query", schema: { type: "string", maxLength: 60 } },
          { name: "country", in: "query", schema: { type: "string", minLength: 2, maxLength: 60 } },
          {
            name: "sort",
            in: "query",
            schema: {
              type: "string",
              enum: ["progress-desc", "days-asc", "donors-desc", "verified-desc", "title-asc"],
            },
          },
          { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 50, default: 20 } },
          { name: "offset", in: "query", schema: { type: "integer", minimum: 0, default: 0 } },
        ],
        responses: {
          "200": { description: "Campaign page" },
          "400": errorResponse,
          "429": errorResponse,
        },
      },
    },
    "/api/campaigns/{slug}": {
      get: {
        tags: ["Campaigns"],
        summary: "One verified campaign",
        parameters: [
          {
            name: "slug",
            in: "path",
            required: true,
            schema: { type: "string", pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$" },
          },
        ],
        responses: {
          "200": { description: "Campaign detail" },
          "400": errorResponse,
          "404": errorResponse,
          "429": errorResponse,
        },
      },
    },
    "/api/donations": {
      post: {
        tags: ["Donations"],
        summary: "Create a validated donation (no payment taken)",
        parameters: [
          {
            name: "Idempotency-Key",
            in: "header",
            required: true,
            description: "8-128 characters: letters, digits, dot, underscore or hyphen.",
            schema: { type: "string", minLength: 8, maxLength: 128 },
          },
          {
            name: "X-Request-Id",
            in: "header",
            required: false,
            schema: { type: "string" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": { schema: { $ref: "#/components/schemas/DonationCreate" } },
          },
        },
        responses: {
          "201": { description: "Donation accepted for simulation" },
          "400": errorResponse,
          "404": errorResponse,
          "409": errorResponse,
          "429": errorResponse,
        },
      },
    },
    "/api/uploads": {
      post: {
        tags: ["Organisations"],
        summary: "Validate and hash a verification document (bytes are discarded)",
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                required: ["intakeId", "kind", "file"],
                properties: {
                  intakeId: { type: "string", minLength: 8, maxLength: 64 },
                  kind: { type: "string", enum: ["registration", "identity", "bank", "supporting"] },
                  file: { type: "string", format: "binary", maxSize: 5242880 },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Document metadata and SHA-256 digest" },
          "400": errorResponse,
          "429": errorResponse,
        },
      },
    },
    "/api/organisation-applications": {
      post: {
        tags: ["Organisations"],
        summary: "Submit an organisation verification application",
        parameters: [
          {
            name: "Idempotency-Key",
            in: "header",
            required: true,
            schema: { type: "string", minLength: 8, maxLength: 128 },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/OrganisationApplicationCreate" },
            },
          },
        },
        responses: {
          "201": { description: "Reference, private view token and status URL" },
          "400": errorResponse,
          "409": errorResponse,
          "429": errorResponse,
        },
      },
    },
    "/api/organisation-applications/{reference}": {
      get: {
        tags: ["Organisations"],
        summary: "Read application state with its private view token",
        parameters: [
          { name: "reference", in: "path", required: true, schema: { type: "string" } },
          { name: "token", in: "query", required: true, schema: { type: "string" } },
        ],
        responses: {
          "200": { description: "State, document checklist and timeline" },
          "400": errorResponse,
          "404": errorResponse,
          "429": errorResponse,
        },
      },
    },
  },
  components: {
    schemas: {
      Error: {
        type: "object",
        required: ["ok", "error", "requestId"],
        properties: {
          ok: { const: false },
          error: {
            type: "object",
            required: ["code", "message"],
            properties: {
              code: { type: "string" },
              message: { type: "string" },
              details: { type: "array", items: { type: "object" } },
            },
          },
          requestId: { type: "string" },
        },
      },
      DonationCreate: {
        type: "object",
        additionalProperties: false,
        required: ["campaignSlug", "email", "amount", "currency"],
        properties: {
          campaignSlug: { type: "string", pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$" },
          email: { type: "string", format: "email" },
          amount: { type: "number", exclusiveMinimum: 0, maximum: 100000 },
          currency: { type: "string", enum: ["USD", "EUR", "GBP", "CAD", "AUD"] },
          monthly: { type: "boolean", default: false },
          coverFees: { type: "boolean", default: false },
          anonymous: { type: "boolean", default: false },
          marketingConsent: { type: "boolean", default: false },
          displayName: { type: "string", maxLength: 80 },
        },
      },
      OrganisationApplicationCreate: {
        type: "object",
        additionalProperties: false,
        required: [
          "intakeId",
          "legalName",
          "legalRecipientName",
          "country",
          "registrationNumber",
          "contactEmail",
          "purpose",
          "settlementCurrency",
          "documents",
          "accuracyConsent",
        ],
        properties: {
          intakeId: { type: "string", minLength: 8, maxLength: 64 },
          legalName: { type: "string", minLength: 2, maxLength: 160 },
          tradingName: { type: "string", maxLength: 160 },
          legalRecipientName: { type: "string", minLength: 2, maxLength: 160 },
          country: { type: "string", minLength: 2, maxLength: 2, description: "ISO 3166-1 alpha-2" },
          registrationNumber: { type: "string", minLength: 2, maxLength: 80 },
          website: { type: "string", maxLength: 200 },
          contactEmail: { type: "string", format: "email" },
          purpose: { type: "string", minLength: 40, maxLength: 1200 },
          settlementCurrency: { type: "string", enum: ["USD", "EUR", "GBP", "CAD", "AUD"] },
          documents: {
            type: "array",
            minItems: 3,
            items: {
              type: "object",
              required: ["token", "kind", "name", "size", "digest"],
              properties: {
                token: { type: "string" },
                kind: { type: "string", enum: ["registration", "identity", "bank", "supporting"] },
                name: { type: "string" },
                size: { type: "integer", minimum: 1 },
                digest: { type: "string", pattern: "^[a-f0-9]{64}$" },
              },
            },
          },
          accuracyConsent: { const: true },
          contactConsent: { type: "boolean", default: false },
        },
      },
    },
  },
};
