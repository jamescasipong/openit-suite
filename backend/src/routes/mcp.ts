import { Hono } from "hono";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { getUser } from "../utils/userState.js";
import { createOpenITMCPServer } from "../mcp/server.js";
import { TOOL_REGISTRY } from "./ai.ts";
import prisma from "../../prisma/client.js";

const mcpRoute = new Hono();

// GET /api/mcp/manifest - MCP Server Discovery Manifest
mcpRoute.get("/manifest", authMiddleware, async (c: any) => {
  const { tenantId } = getUser(c);

  const tools = Object.values(TOOL_REGISTRY).map((t) => ({
    name: t.name,
    description: t.description,
    parameters: t.parameters,
    requiresConfirmation: t.requiresConfirmation || false,
  }));

  const resources = [
    {
      uri: "openit://inventory/summary",
      name: "IT Infrastructure Summary",
      description: "Real-time count of devices, employees, and status breakdown",
    },
    {
      uri: "openit://employees/list",
      name: "Staff Directory",
      description: "List of employees, positions, and department assignments",
    },
    {
      uri: "openit://devices/list",
      name: "IT Asset Inventory",
      description: "List of devices, serial numbers, models, and assignment status",
    },
  ];

  return c.json({
    status: "success",
    server: {
      name: "OpenIT Suite MCP Server",
      version: "1.0.0",
      protocolVersion: "2024-11-05",
      tenantId,
    },
    resources,
    tools,
  });
});

// POST /api/mcp/rpc - Standard JSON-RPC 2.0 MCP Request Endpoint
mcpRoute.post("/rpc", authMiddleware, async (c: any) => {
  const { tenantId, id: userId } = getUser(c);
  const body = await c.req.json();
  const { method, params, id } = body;

  try {
    if (method === "resources/list") {
      return c.json({
        jsonrpc: "2.0",
        id,
        result: {
          resources: [
            {
              uri: "openit://inventory/summary",
              name: "IT Infrastructure Summary",
              description: "Real-time count of devices, employees, and asset status distribution",
              mimeType: "application/json",
            },
            {
              uri: "openit://employees/list",
              name: "Staff Directory",
              description: "List of active employees, position titles, and department assignments",
              mimeType: "application/json",
            },
            {
              uri: "openit://devices/list",
              name: "IT Asset Inventory",
              description: "Complete list of devices, serial numbers, models, and assignment status",
              mimeType: "application/json",
            },
          ],
        },
      });
    }

    if (method === "resources/read") {
      const uri = params?.uri;
      if (uri === "openit://inventory/summary") {
        const devicesCount = await prisma.device.count({ where: { tenantId } });
        const employeesCount = await prisma.employee.count({ where: { tenantId } });
        const statusCounts = await prisma.device.groupBy({
          by: ["status"],
          where: { tenantId },
          _count: true,
        });

        return c.json({
          jsonrpc: "2.0",
          id,
          result: {
            contents: [
              {
                uri,
                mimeType: "application/json",
                text: JSON.stringify({ devicesCount, employeesCount, statusCounts }, null, 2),
              },
            ],
          },
        });
      }

      if (uri === "openit://employees/list") {
        const employees = await prisma.employee.findMany({
          where: { tenantId },
          include: { department: true },
          take: 50,
        });

        return c.json({
          jsonrpc: "2.0",
          id,
          result: {
            contents: [
              {
                uri,
                mimeType: "application/json",
                text: JSON.stringify(employees, null, 2),
              },
            ],
          },
        });
      }

      if (uri === "openit://devices/list") {
        const devices = await prisma.device.findMany({
          where: { tenantId },
          include: { employee: true },
          take: 50,
        });

        return c.json({
          jsonrpc: "2.0",
          id,
          result: {
            contents: [
              {
                uri,
                mimeType: "application/json",
                text: JSON.stringify(devices, null, 2),
              },
            ],
          },
        });
      }

      return c.json({
        jsonrpc: "2.0",
        id,
        error: { code: -32602, message: `Resource not found: ${uri}` },
      });
    }

    if (method === "tools/list") {
      const tools = Object.values(TOOL_REGISTRY).map((t) => ({
        name: t.name,
        description: t.description,
        inputSchema: {
          type: "object",
          properties: t.parameters,
        },
      }));

      return c.json({
        jsonrpc: "2.0",
        id,
        result: { tools },
      });
    }

    if (method === "tools/call") {
      const { name, arguments: args } = params || {};
      const tool = TOOL_REGISTRY[name];

      if (!tool) {
        return c.json({
          jsonrpc: "2.0",
          id,
          error: { code: -32601, message: `MCP Tool "${name}" not found.` },
        });
      }

      if (tool.requiresConfirmation) {
        const confirmationText = tool.confirmationMessage
          ? tool.confirmationMessage(args)
          : `⚠️ **Action Requires Confirmation**: Operation "${name}" will modify database records.`;

        return c.json({
          jsonrpc: "2.0",
          id,
          result: {
            requiresConfirmation: true,
            pendingActionPayload: {
              actionType: name,
              description: confirmationText,
              params: args,
            },
            content: [
              {
                type: "text",
                text: confirmationText,
              },
            ],
          },
        });
      }

      const { result, responseText, steps } = await tool.execute(args || {}, tenantId, userId);

      return c.json({
        jsonrpc: "2.0",
        id,
        result: {
          content: [
            {
              type: "text",
              text: responseText,
            },
          ],
          result,
          steps,
        },
      });
    }

    return c.json({
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Unsupported method: ${method}` },
    });
  } catch (err: any) {
    return c.json({
      jsonrpc: "2.0",
      id,
      error: { code: -32000, message: err.message || "MCP Execution Error" },
    });
  }
});

export default mcpRoute;
