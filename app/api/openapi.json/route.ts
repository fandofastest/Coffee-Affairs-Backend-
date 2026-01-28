import type { NextRequest } from "next/server";
import { corsPreflight, withCors } from "@/lib/cors";
import { jsonOk } from "@/lib/response";

export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req);
}

export async function GET(req: NextRequest) {
  const spec = {
    openapi: "3.0.3",
    info: {
      title: "Coffee Affairs API",
      version: "1.0.0",
    },
    servers: [{ url: "/" }],
    tags: [
      { name: "Admin" },
      { name: "Public" },
      { name: "Feedback" },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        ApiError: {
          type: "object",
          properties: {
            error: {
              type: "object",
              properties: {
                code: { type: "string" },
                message: { type: "string" },
              },
              required: ["code", "message"],
            },
          },
          required: ["error"],
        },
        AdminLoginRequest: {
          type: "object",
          properties: {
            email: { type: "string", format: "email" },
            password: { type: "string" },
          },
          required: ["email", "password"],
        },
        AdminLoginResponse: {
          type: "object",
          properties: {
            token: { type: "string" },
            role: { type: "string", enum: ["admin"] },
          },
          required: ["token", "role"],
        },
        Category: {
          type: "object",
          properties: {
            _id: { type: "string" },
            name: { type: "string" },
            description: { type: "string", nullable: true },
            isActive: { type: "boolean" },
            sortOrder: { type: "integer" },
            createdAt: { type: "string" },
            updatedAt: { type: "string" },
          },
          required: ["name", "isActive", "sortOrder"],
        },
        CategoryCreate: {
          type: "object",
          properties: {
            name: { type: "string" },
            description: { type: "string" },
            isActive: { type: "boolean" },
            sortOrder: { type: "integer" },
          },
          required: ["name"],
        },
        CategoryUpdate: {
          type: "object",
          properties: {
            name: { type: "string" },
            description: { type: "string" },
            isActive: { type: "boolean" },
            sortOrder: { type: "integer" },
          },
        },
        MenuItem: {
          type: "object",
          properties: {
            _id: { type: "string" },
            name: { type: "string" },
            description: { type: "string", nullable: true },
            price: { type: "number" },
            currency: { type: "string" },
            categoryId: { type: "string" },
            imageUrl: { type: "string", nullable: true },
            isAvailable: { type: "boolean" },
            createdAt: { type: "string" },
            updatedAt: { type: "string" },
          },
          required: ["name", "price", "currency", "categoryId", "isAvailable"],
        },
        MenuItemCreate: {
          type: "object",
          properties: {
            name: { type: "string" },
            description: { type: "string" },
            price: { type: "number" },
            currency: { type: "string" },
            categoryId: { type: "string" },
            imageUrl: { type: "string" },
            isAvailable: { type: "boolean" },
          },
          required: ["name", "price", "categoryId"],
        },
        MenuItemUpdate: {
          type: "object",
          properties: {
            name: { type: "string" },
            description: { type: "string" },
            price: { type: "number" },
            currency: { type: "string" },
            categoryId: { type: "string" },
            imageUrl: { type: "string" },
            isAvailable: { type: "boolean" },
          },
        },
        Promotion: {
          type: "object",
          properties: {
            _id: { type: "string" },
            title: { type: "string" },
            description: { type: "string", nullable: true },
            imageUrl: { type: "string", nullable: true },
            startsAt: { type: "string", nullable: true },
            endsAt: { type: "string", nullable: true },
            isActive: { type: "boolean" },
            createdAt: { type: "string" },
            updatedAt: { type: "string" },
          },
          required: ["title", "isActive"],
        },
        PromotionCreate: {
          type: "object",
          properties: {
            title: { type: "string" },
            description: { type: "string" },
            imageUrl: { type: "string" },
            startsAt: { type: "string", format: "date-time" },
            endsAt: { type: "string", format: "date-time" },
            isActive: { type: "boolean" },
          },
          required: ["title"],
        },
        PromotionUpdate: {
          type: "object",
          properties: {
            title: { type: "string" },
            description: { type: "string" },
            imageUrl: { type: "string" },
            startsAt: { type: "string", format: "date-time" },
            endsAt: { type: "string", format: "date-time" },
            isActive: { type: "boolean" },
          },
        },
        FeedbackCreate: {
          type: "object",
          properties: {
            name: { type: "string" },
            email: { type: "string", format: "email" },
            message: { type: "string" },
            rating: { type: "integer", minimum: 1, maximum: 5 },
          },
          required: ["message"],
        },
        IdResponse: {
          type: "object",
          properties: { id: { type: "string" } },
          required: ["id"],
        },
        OkResponse: {
          type: "object",
          properties: { ok: { type: "boolean" } },
          required: ["ok"],
        },
      },
    },
    paths: {
      "/api/v1/admin/login": {
        post: {
          tags: ["Admin"],
          summary: "Admin login",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/AdminLoginRequest" },
              },
            },
          },
          responses: {
            "200": {
              description: "OK",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/AdminLoginResponse" },
                },
              },
            },
            "400": {
              description: "Validation error",
              content: {
                "application/json": { schema: { $ref: "#/components/schemas/ApiError" } },
              },
            },
            "401": {
              description: "Unauthorized",
              content: {
                "application/json": { schema: { $ref: "#/components/schemas/ApiError" } },
              },
            },
          },
        },
      },

      "/api/v1/store": {
        get: {
          tags: ["Public"],
          summary: "Get store (latest)",
          responses: {
            "200": {
              description: "OK",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: { store: { type: "object", nullable: true } },
                  },
                },
              },
            },
          },
        },
      },

      "/api/v1/categories": {
        get: {
          tags: ["Public"],
          summary: "List active categories",
          responses: {
            "200": {
              description: "OK",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      categories: {
                        type: "array",
                        items: { $ref: "#/components/schemas/Category" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },

      "/api/v1/menu": {
        get: {
          tags: ["Public"],
          summary: "List available menu items",
          responses: {
            "200": {
              description: "OK",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      menu: {
                        type: "array",
                        items: { $ref: "#/components/schemas/MenuItem" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },

      "/api/v1/promotions": {
        get: {
          tags: ["Public"],
          summary: "List active promotions",
          responses: {
            "200": {
              description: "OK",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      promotions: {
                        type: "array",
                        items: { $ref: "#/components/schemas/Promotion" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },

      "/api/v1/feedback": {
        post: {
          tags: ["Feedback"],
          summary: "Submit feedback",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/FeedbackCreate" },
              },
            },
          },
          responses: {
            "201": {
              description: "Created",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/IdResponse" },
                },
              },
            },
            "400": {
              description: "Validation error",
              content: {
                "application/json": { schema: { $ref: "#/components/schemas/ApiError" } },
              },
            },
          },
        },
      },

      "/api/v1/admin/categories": {
        get: {
          tags: ["Admin"],
          summary: "List all categories (admin)",
          security: [{ bearerAuth: [] }],
          responses: {
            "200": {
              description: "OK",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      categories: {
                        type: "array",
                        items: { $ref: "#/components/schemas/Category" },
                      },
                    },
                  },
                },
              },
            },
            "401": { description: "Unauthorized", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } } },
            "403": { description: "Forbidden", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } } },
          },
        },
        post: {
          tags: ["Admin"],
          summary: "Create category",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/CategoryCreate" },
              },
            },
          },
          responses: {
            "201": { description: "Created" },
            "400": { description: "Validation error", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } } },
            "401": { description: "Unauthorized", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } } },
            "403": { description: "Forbidden", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } } },
          },
        },
      },

      "/api/v1/admin/categories/{id}": {
        put: {
          tags: ["Admin"],
          summary: "Update category",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          requestBody: {
            required: true,
            content: { "application/json": { schema: { $ref: "#/components/schemas/CategoryUpdate" } } },
          },
          responses: {
            "200": { description: "OK" },
            "400": { description: "Validation error", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } } },
            "404": { description: "Not found", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } } },
          },
        },
        delete: {
          tags: ["Admin"],
          summary: "Delete category",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          responses: {
            "200": { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/OkResponse" } } } },
            "404": { description: "Not found", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } } },
          },
        },
      },

      "/api/v1/admin/menu": {
        get: {
          tags: ["Admin"],
          summary: "List all menu items (admin)",
          security: [{ bearerAuth: [] }],
          responses: {
            "200": {
              description: "OK",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      menu: {
                        type: "array",
                        items: { $ref: "#/components/schemas/MenuItem" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        post: {
          tags: ["Admin"],
          summary: "Create menu item",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: { "application/json": { schema: { $ref: "#/components/schemas/MenuItemCreate" } } },
          },
          responses: {
            "201": { description: "Created" },
            "400": { description: "Validation error", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } } },
          },
        },
      },

      "/api/v1/admin/menu/{id}": {
        put: {
          tags: ["Admin"],
          summary: "Update menu item",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          requestBody: {
            required: true,
            content: { "application/json": { schema: { $ref: "#/components/schemas/MenuItemUpdate" } } },
          },
          responses: {
            "200": { description: "OK" },
          },
        },
        delete: {
          tags: ["Admin"],
          summary: "Delete menu item",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          responses: {
            "200": { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/OkResponse" } } } },
          },
        },
      },

      "/api/v1/admin/promotions": {
        get: {
          tags: ["Admin"],
          summary: "List all promotions (admin)",
          security: [{ bearerAuth: [] }],
          responses: {
            "200": {
              description: "OK",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      promotions: {
                        type: "array",
                        items: { $ref: "#/components/schemas/Promotion" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        post: {
          tags: ["Admin"],
          summary: "Create promotion",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: { "application/json": { schema: { $ref: "#/components/schemas/PromotionCreate" } } },
          },
          responses: {
            "201": { description: "Created" },
            "400": { description: "Validation error", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } } },
          },
        },
      },

      "/api/v1/admin/promotions/{id}": {
        put: {
          tags: ["Admin"],
          summary: "Update promotion",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          requestBody: {
            required: true,
            content: { "application/json": { schema: { $ref: "#/components/schemas/PromotionUpdate" } } },
          },
          responses: {
            "200": { description: "OK" },
          },
        },
        delete: {
          tags: ["Admin"],
          summary: "Delete promotion",
          security: [{ bearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          responses: {
            "200": { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/OkResponse" } } } },
          },
        },
      },
    },
  };

  return withCors(jsonOk(spec), req);
}
