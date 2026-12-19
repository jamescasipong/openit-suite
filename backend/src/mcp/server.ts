import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import {
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import prisma from "../../prisma/client.js";
import { TOOL_REGISTRY } from "../routes/ai.js";

/**
 * OpenIT Suite Model Context Protocol (MCP) Server
 * Exposes standardized Resources (Read-only DB views) and Tools (State-changing actions).
 */
export function createOpenITMCPServer(tenantId: string, userId?: string) {
  const server = new Server(
    {
      name: "openit-suite-mcp-server",
      version: "1.0.0",
    },
    {
      capabilities: {
        resources: {},
        tools: {},
      },
    }
  );

  // ════════════════════════════════════════════════════════════════
  // 1. MCP RESOURCES (Read-only standardized DB insights)
  // ════════════════════════════════════════════════════════════════
  server.setRequestHandler(ListResourcesRequestSchema, async () => {
    return {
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
    };
  });

  server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
    const uri = request.params.uri;

    if (uri === "openit://inventory/summary") {
      const devicesCount = await prisma.device.count({ where: { tenantId } });
      const employeesCount = await prisma.employee.count({ where: { tenantId } });
      const statusCounts = await prisma.device.groupBy({
        by: ["status"],
        where: { tenantId },
        _count: true,
      });

      return {
        contents: [
          {
            uri,
            mimeType: "application/json",
            text: JSON.stringify({ devicesCount, employeesCount, statusCounts }, null, 2),
          },
        ],
      };
    }

    if (uri === "openit://employees/list") {
      const employees = await prisma.employee.findMany({
        where: { tenantId },
        include: { department: true },
        take: 50,
      });

      return {
        contents: [
          {
            uri,
            mimeType: "application/json",
            text: JSON.stringify(employees, null, 2),
          },
        ],
      };
    }

    if (uri === "openit://devices/list") {
      const devices = await prisma.device.findMany({
        where: { tenantId },
        include: { employee: true },
        take: 50,
      });

      return {
        contents: [
          {
            uri,
            mimeType: "application/json",
            text: JSON.stringify(devices, null, 2),
          },
        ],
      };
    }

    throw new Error(`Resource not found: ${uri}`);
  });

  // ════════════════════════════════════════════════════════════════
  // 2. MCP TOOLS (Standardized functional actions)
  // ════════════════════════════════════════════════════════════════
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    const tools = Object.values(TOOL_REGISTRY).map((t) => ({
      name: t.name,
      description: t.description,
      inputSchema: {
        type: "object",
        properties: t.parameters,
      },
    }));

    return { tools };
  });

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    const tool = TOOL_REGISTRY[name];

    if (!tool) {
      throw new Error(`MCP Tool "${name}" is not registered on this OpenIT server.`);
    }

    const { result, responseText, steps } = await tool.execute(args || {}, tenantId, userId);

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({ response: responseText, steps, result }, null, 2),
        },
      ],
    };
  });

  return server;
}
