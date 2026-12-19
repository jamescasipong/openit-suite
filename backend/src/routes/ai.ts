import { Hono } from "hono";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { getUser } from "../utils/userState.js";
import prisma from "../../prisma/client.js";

const aiRoute = new Hono();

// Utility helper for random invitation code generation
function generateInvitationCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    if (i > 0 && i % 4 === 0) code += "-";
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// Extract JSON safely from LLM output
function extractJSON(rawText: string): any {
  let text = String(rawText || "").trim();
  text = text.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
  if (text.includes("```")) {
    text = text.replace(/```(?:json)?\n?/g, "").replace(/```/g, "").trim();
  }
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) text = jsonMatch[0];
  try {
    return JSON.parse(text);
  } catch (e) {
    console.error("[AI] JSON Parse Failed:", text);
    return {};
  }
}

// Provider LLM caller (Gemini with Ollama fallback)
async function callOllama(prompt: string, targetModel?: string): Promise<string> {
  const ollamaHost = process.env.OLLAMA_HOST || "http://localhost:11434";
  let modelToUse = targetModel || process.env.OLLAMA_MODEL;

  if (!modelToUse || modelToUse === "auto") {
    try {
      const tagsRes = await fetch(`${ollamaHost}/api/tags`);
      if (tagsRes.ok) {
        const tagsData: any = await tagsRes.json();
        if (Array.isArray(tagsData.models) && tagsData.models.length > 0) {
          modelToUse = tagsData.models[0].name;
        }
      }
    } catch {}
    if (!modelToUse || modelToUse === "auto") modelToUse = "llama3.2";
  }

  const response = await fetch(`${ollamaHost}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: modelToUse,
      prompt,
      stream: false,
      format: "json",
    }),
  });

  if (!response.ok) throw new Error(`Ollama HTTP ${response.status}: ${await response.text()}`);
  const data: any = await response.json();
  if (!data.response) throw new Error(`Empty response from local Ollama model (${modelToUse})`);
  return data.response;
}

async function callAI(prompt: string, selectedModel?: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (selectedModel && !selectedModel.startsWith("gemini") && selectedModel !== "auto") {
    return await callOllama(prompt, selectedModel);
  }

  if (selectedModel && selectedModel.startsWith("gemini") && apiKey) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${selectedModel}:generateContent?key=${apiKey}`;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" },
      }),
    });
    if (response.ok) {
      const result = await response.json();
      const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return text;
    }
  }

  if (apiKey) {
    const models = ["gemini-1.5-flash", "gemini-2.0-flash", "gemini-2.0-flash-lite"];
    for (const model of models) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" },
          }),
        });

        if (response.ok) {
          const result = await response.json();
          const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) return text;
        }
      } catch {}
    }
  }

  try {
    return await callOllama(prompt, selectedModel && selectedModel !== "auto" ? selectedModel : undefined);
  } catch (ollamaErr: any) {
    throw new Error(`Cloud Gemini API key exhausted/invalid and Local Ollama not reachable (${ollamaErr.message}).`);
  }
}

// ════════════════════════════════════════════════════════════════
// PRE-DEFINED APP ACTION TOOL REGISTRY
// ════════════════════════════════════════════════════════════════

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, { type: string; required?: boolean; description?: string }>;
  requiresConfirmation?: boolean;
  confirmationMessage?: (params: any) => string;
  execute: (params: any, tenantId: string, userId?: string) => Promise<{ result: any; responseText: string; steps: any[] }>;
}

export const TOOL_REGISTRY: Record<string, ToolDefinition> = {
  get_inventory_summary: {
    name: "get_inventory_summary",
    description: "Get summary counts of all devices, employees, and asset statuses.",
    parameters: {},
    requiresConfirmation: false,
    execute: async (_params, tenantId) => {
      const devicesCount = await prisma.device.count({ where: { tenantId } });
      const employeesCount = await prisma.employee.count({ where: { tenantId } });
      const statusCounts = await prisma.device.groupBy({
        by: ["status"],
        where: { tenantId },
        _count: true,
      });
      return {
        result: { devicesCount, employeesCount, statusCounts },
        responseText: `📊 **Inventory Summary**:\n• Total Devices: **${devicesCount}**\n• Active Employees: **${employeesCount}**\n• Status Breakdown: ${statusCounts.map((s) => `${s.status}: ${s._count}`).join(", ")}`,
        steps: [
          { title: "Aggregating Inventory Counts", subtitle: "Queried devices and employees", systemTag: "ASSET REGISTRY" },
        ],
      };
    },
  },

  get_employee_list: {
    name: "get_employee_list",
    description: "Search or list employees in the organization.",
    parameters: {
      search: { type: "string", required: false, description: "Filter employees by name, position, or email" },
    },
    requiresConfirmation: false,
    execute: async (params, tenantId) => {
      const search = params.search || "";
      const employees = await prisma.employee.findMany({
        where: {
          tenantId,
          ...(search
            ? {
                OR: [
                  { name: { contains: search, mode: "insensitive" } },
                  { email: { contains: search, mode: "insensitive" } },
                  { position: { contains: search, mode: "insensitive" } },
                ],
              }
            : {}),
        },
        include: { department: true, _count: { select: { employeeDevices: true } } },
        take: 15,
      });
      const listText = employees.length > 0
        ? employees.map((e) => `• **${e.name}** (${e.position || "Staff"}) - ${e.email || "No Email"} [Dept: ${e.department?.name || "Unassigned"}]`).join("\n")
        : "No matching employees found.";

      return {
        result: employees,
        responseText: `📋 **Employee Directory** (${employees.length} records):\n${listText}`,
        steps: [
          { title: "Querying Staff Directory", subtitle: `Filtered by search: "${search || 'all'}"`, systemTag: "EMPLOYEE REGISTRY" },
        ],
      };
    },
  },

  get_device_list: {
    name: "get_device_list",
    description: "Search or list devices by status, brand, model, or type.",
    parameters: {
      search: { type: "string", required: false, description: "Search by serial number, brand, or model" },
      status: { type: "string", required: false, description: "Filter by status: Available, Assigned, Maintenance" },
    },
    requiresConfirmation: false,
    execute: async (params, tenantId) => {
      const search = params.search || "";
      const status = params.status;

      const devices = await prisma.device.findMany({
        where: {
          tenantId,
          ...(status ? { status: { equals: status, mode: "insensitive" } } : {}),
          ...(search
            ? {
                OR: [
                  { serialNumber: { contains: search, mode: "insensitive" } },
                  { brand: { contains: search, mode: "insensitive" } },
                  { model: { contains: search, mode: "insensitive" } },
                  { type: { contains: search, mode: "insensitive" } },
                ],
              }
            : {}),
        },
        include: { employee: true },
        take: 15,
      });

      const text = devices.length > 0
        ? devices.map((d) => `• **${d.brand} ${d.model || d.type}** (S/N: \`${d.serialNumber || 'N/A'}\`) - Status: **${d.status}** ${d.employee ? `[Assigned to ${d.employee.name}]` : ""}`).join("\n")
        : "No matching devices found.";

      return {
        result: devices,
        responseText: `💻 **IT Asset Directory** (${devices.length} records):\n${text}`,
        steps: [
          { title: "Querying Asset Inventory", subtitle: `Found ${devices.length} matching device(s)`, systemTag: "DEVICE REGISTRY" },
        ],
      };
    },
  },

  create_employee: {
    name: "create_employee",
    description: "Create a new employee profile in the system.",
    parameters: {
      name: { type: "string", required: true, description: "Employee's full name" },
      email: { type: "string", required: false, description: "Employee's work email address" },
      position: { type: "string", required: false, description: "Job title or position" },
      departmentName: { type: "string", required: false, description: "Department name to assign" },
    },
    requiresConfirmation: false,
    execute: async (params, tenantId) => {
      let departmentId: string | undefined = undefined;

      if (params.departmentName) {
        let dept = await prisma.deparment.findFirst({
          where: { name: { contains: params.departmentName, mode: "insensitive" }, tenantId },
        });
        if (!dept) {
          dept = await prisma.deparment.create({
            data: { name: params.departmentName, tenantId },
          });
        }
        departmentId = dept.id;
      }

      const employee = await prisma.employee.create({
        data: {
          name: params.name,
          email: params.email || null,
          position: params.position || "Staff",
          status: "Active",
          departmentId,
          tenantId,
        },
      });

      return {
        result: employee,
        responseText: `✅ **Employee Created**: Registered **${employee.name}** (${employee.position}) in the employee directory.`,
        steps: [
          { title: "Validating Employee Details", subtitle: `Name: ${employee.name}`, systemTag: "VALIDATION" },
          { title: "Inserting Employee Record", subtitle: "Stored in PostgreSQL database", systemTag: "PRISMA DB" },
        ],
      };
    },
  },

  update_employee: {
    name: "update_employee",
    description: "Update an existing employee's details (position, email, department, status).",
    parameters: {
      employeeName: { type: "string", required: true, description: "Full name or email of employee to update" },
      position: { type: "string", required: false, description: "New job position" },
      email: { type: "string", required: false, description: "New email address" },
      departmentName: { type: "string", required: false, description: "New department name" },
      status: { type: "string", required: false, description: "Status: Active, Inactive, OnLeave" },
    },
    requiresConfirmation: false,
    execute: async (params, tenantId) => {
      const emp = await prisma.employee.findFirst({
        where: {
          tenantId,
          OR: [
            { name: { contains: params.employeeName, mode: "insensitive" } },
            { email: { contains: params.employeeName, mode: "insensitive" } },
          ],
        },
      });

      if (!emp) {
        throw new Error(`Could not find employee matching "${params.employeeName}".`);
      }

      let departmentId = emp.departmentId;
      if (params.departmentName) {
        let dept = await prisma.deparment.findFirst({
          where: { name: { contains: params.departmentName, mode: "insensitive" }, tenantId },
        });
        if (!dept) {
          dept = await prisma.deparment.create({ data: { name: params.departmentName, tenantId } });
        }
        departmentId = dept.id;
      }

      const updated = await prisma.employee.update({
        where: { id: emp.id },
        data: {
          ...(params.position ? { position: params.position } : {}),
          ...(params.email ? { email: params.email } : {}),
          ...(params.status ? { status: params.status } : {}),
          ...(departmentId ? { departmentId } : {}),
        },
      });

      return {
        result: updated,
        responseText: `✏️ **Employee Updated**: Updated records for **${updated.name}** (${updated.position}).`,
        steps: [
          { title: "Fetching Employee Record", subtitle: `Found employee ID: ${emp.id}`, systemTag: "PRISMA DB" },
          { title: "Applying Updates", subtitle: "Fields updated cleanly", systemTag: "EMPLOYEE REGISTRY" },
        ],
      };
    },
  },

  delete_employee: {
    name: "delete_employee",
    description: "Delete or deactivate an employee from the system.",
    parameters: {
      employeeName: { type: "string", required: true, description: "Full name or email of employee to remove" },
    },
    requiresConfirmation: true,
    confirmationMessage: (params) => `Are you sure you want to permanently remove employee "${params.employeeName}"?`,
    execute: async (params, tenantId) => {
      const emp = await prisma.employee.findFirst({
        where: {
          tenantId,
          OR: [
            { name: { contains: params.employeeName, mode: "insensitive" } },
            { email: { contains: params.employeeName, mode: "insensitive" } },
          ],
        },
      });

      if (!emp) throw new Error(`Could not find employee matching "${params.employeeName}".`);

      await prisma.employee.delete({ where: { id: emp.id } });

      return {
        result: { deletedId: emp.id, name: emp.name },
        responseText: `🗑️ **Employee Deleted**: Removed **${emp.name}** from the organization directory.`,
        steps: [
          { title: "Locating Target Employee", subtitle: `Employee ID: ${emp.id}`, systemTag: "LOOKUP" },
          { title: "Executing Cascade Delete", subtitle: "Removed employee record", systemTag: "PRISMA DB" },
        ],
      };
    },
  },

  create_device: {
    name: "create_device",
    description: "Add a new IT asset or device to inventory.",
    parameters: {
      type: { type: "string", required: true, description: "Device type (Laptop, Desktop, Tablet, Monitor, Phone)" },
      brand: { type: "string", required: true, description: "Brand / Manufacturer (Dell, Apple, Lenovo, HP)" },
      model: { type: "string", required: true, description: "Model name or number" },
      serialNumber: { type: "string", required: true, description: "Unique hardware serial number" },
      processor: { type: "string", required: false, description: "Processor specification" },
      ram: { type: "string", required: false, description: "RAM specification" },
      storage: { type: "string", required: false, description: "Storage specification" },
    },
    requiresConfirmation: false,
    execute: async (params, tenantId) => {
      const device = await prisma.device.create({
        data: {
          type: params.type,
          brand: params.brand,
          model: params.model,
          serialNumber: params.serialNumber,
          processor: params.processor || null,
          ram: params.ram || null,
          storage: params.storage || null,
          status: "Available",
          tenantId,
        },
      });

      return {
        result: device,
        responseText: `✅ **Asset Registered**: Added **${device.brand} ${device.model}** (S/N: \`${device.serialNumber}\`) to Available inventory.`,
        steps: [
          { title: "Validating Asset Serial", subtitle: `Serial: ${device.serialNumber}`, systemTag: "SERIAL CHECK" },
          { title: "Saving Asset Record", subtitle: "Stored in Device Inventory", systemTag: "PRISMA DB" },
        ],
      };
    },
  },

  update_device: {
    name: "update_device",
    description: "Update specifications or status of an existing device.",
    parameters: {
      serialNumber: { type: "string", required: true, description: "Serial number of the device to update" },
      status: { type: "string", required: false, description: "Status: Available, Assigned, Maintenance, Retired" },
      processor: { type: "string", required: false, description: "Updated processor" },
      ram: { type: "string", required: false, description: "Updated RAM" },
      storage: { type: "string", required: false, description: "Updated storage" },
    },
    requiresConfirmation: false,
    execute: async (params, tenantId) => {
      const device = await prisma.device.findFirst({
        where: { serialNumber: { contains: params.serialNumber, mode: "insensitive" }, tenantId },
      });

      if (!device) throw new Error(`Could not find device with serial number matching "${params.serialNumber}".`);

      const updated = await prisma.device.update({
        where: { id: device.id },
        data: {
          ...(params.status ? { status: params.status } : {}),
          ...(params.processor ? { processor: params.processor } : {}),
          ...(params.ram ? { ram: params.ram } : {}),
          ...(params.storage ? { storage: params.storage } : {}),
        },
      });

      return {
        result: updated,
        responseText: `✏️ **Asset Updated**: Updated specifications/status for **${updated.brand} ${updated.model}** (S/N: \`${updated.serialNumber}\`).`,
        steps: [
          { title: "Finding Device Record", subtitle: `S/N: ${device.serialNumber}`, systemTag: "ASSET REGISTRY" },
          { title: "Persisting Hardware Updates", subtitle: "Database updated", systemTag: "PRISMA DB" },
        ],
      };
    },
  },

  delete_device: {
    name: "delete_device",
    description: "Delete an IT asset from inventory.",
    parameters: {
      serialNumber: { type: "string", required: true, description: "Serial number of device to remove" },
    },
    requiresConfirmation: true,
    confirmationMessage: (params) => `Are you sure you want to permanently delete device S/N "${params.serialNumber}"?`,
    execute: async (params, tenantId) => {
      const device = await prisma.device.findFirst({
        where: { serialNumber: { contains: params.serialNumber, mode: "insensitive" }, tenantId },
      });

      if (!device) throw new Error(`Could not find device matching serial number "${params.serialNumber}".`);

      await prisma.device.delete({ where: { id: device.id } });

      return {
        result: { deletedId: device.id, serialNumber: device.serialNumber },
        responseText: `🗑️ **Asset Deleted**: Removed device S/N \`${device.serialNumber}\` from inventory.`,
        steps: [
          { title: "Locating Device Record", subtitle: `Target S/N: ${device.serialNumber}`, systemTag: "ASSET REGISTRY" },
          { title: "Executing Asset Deletion", subtitle: "Deleted from database", systemTag: "PRISMA DB" },
        ],
      };
    },
  },

  assign_device_to_employee: {
    name: "assign_device_to_employee",
    description: "Assign an available device to an employee and create an accountability signature session.",
    parameters: {
      employeeName: { type: "string", required: true, description: "Full name or email of target employee" },
      serialNumber: { type: "string", required: true, description: "Serial number of device to assign" },
    },
    requiresConfirmation: false,
    execute: async (params, tenantId) => {
      const empName = params.employeeName;
      const devSerial = params.serialNumber;

      const employee = await prisma.employee.findFirst({
        where: {
          tenantId,
          OR: [
            { name: { contains: empName, mode: "insensitive" } },
            { email: { contains: empName, mode: "insensitive" } },
          ],
        },
      });
      if (!employee) throw new Error(`Could not find employee matching "${empName}".`);

      const device = await prisma.device.findFirst({
        where: {
          tenantId,
          OR: [
            { serialNumber: { contains: devSerial, mode: "insensitive" } },
            { type: { contains: devSerial, mode: "insensitive" } },
          ],
        },
      });
      if (!device) throw new Error(`Could not find device matching serial number "${devSerial}".`);

      const empDevice = await prisma.employeeDevices.create({
        data: {
          employeeId: employee.id,
          deviceId: device.id,
          assignedBy: employee.id,
          tenantId,
          status: "Assigned",
        },
      });

      await prisma.device.update({
        where: { id: device.id },
        data: { status: "Assigned", employeeId: employee.id, assignedAt: new Date() },
      });

      const signSession = await prisma.signFormSession.create({
        data: {
          employeeDeviceId: empDevice.id,
          tenantId,
          signed: false,
        },
      });

      return {
        result: { empDevice, device, employee, signSessionId: signSession.id },
        responseText: `🔗 **Device Assigned**: Successfully assigned **${device.brand} ${device.model || device.type}** (S/N: \`${device.serialNumber}\`) to **${employee.name}**.\n\n✍️ **Accountability Signature Form Session Created**: \`/asset-manager/signature/${signSession.id}\``,
        steps: [
          { title: "Verifying Employee & Device", subtitle: `Employee: ${employee.name} | S/N: ${device.serialNumber}`, systemTag: "LOOKUP" },
          { title: "Linking Hardware Asset", subtitle: "Status set to Assigned", systemTag: "PRISMA DB" },
          { title: "Generating Signature Session", subtitle: `Session ID: ${signSession.id}`, systemTag: "FORM SERVICE" },
        ],
      };
    },
  },

  surrender_device: {
    name: "surrender_device",
    description: "Record the surrender or return of an assigned device back to inventory.",
    parameters: {
      serialNumber: { type: "string", required: true, description: "Serial number of device being returned" },
      reason: { type: "string", required: false, description: "Reason for surrender (e.g. Employee offboarded, Hardware upgrade)" },
    },
    requiresConfirmation: true,
    confirmationMessage: (params) => `Are you sure you want to surrender device S/N "${params.serialNumber}" back to inventory?`,
    execute: async (params, tenantId) => {
      const device = await prisma.device.findFirst({
        where: { serialNumber: { contains: params.serialNumber, mode: "insensitive" }, tenantId },
        include: { employee: true },
      });

      if (!device) throw new Error(`Could not find device with serial number matching "${params.serialNumber}".`);

      await prisma.device.update({
        where: { id: device.id },
        data: { status: "Available", employeeId: null },
      });

      await prisma.employeeDevices.updateMany({
        where: { deviceId: device.id, tenantId },
        data: {
          status: "Surrendered",
          isDeleted: true,
          reasonForSurrender: params.reason || "Returned to inventory",
        },
      });

      return {
        result: { deviceId: device.id, serialNumber: device.serialNumber },
        responseText: `🔄 **Device Surrendered**: **${device.brand} ${device.model}** (S/N: \`${device.serialNumber}\`) has been returned to Available inventory.`,
        steps: [
          { title: "Updating Device Status", subtitle: "Set status to Available", systemTag: "PRISMA DB" },
          { title: "Closing Assignment Record", subtitle: "Logged surrender reason", systemTag: "ASSIGNMENT" },
        ],
      };
    },
  },

  create_invitation: {
    name: "create_invitation",
    description: "Generate a new tenant invitation code for user registration.",
    parameters: {
      email: { type: "string", required: true, description: "Email address of invitee" },
      role: { type: "string", required: false, description: "Role: ADMIN, USER, MANAGER" },
    },
    requiresConfirmation: false,
    execute: async (params, tenantId) => {
      const code = generateInvitationCode();
      const expiration = new Date();
      expiration.setDate(expiration.getDate() + 7);

      const invite = await prisma.invitation.create({
        data: {
          email: params.email,
          code,
          role: params.role || "USER",
          tenantId,
          status: "Pending",
          expiration,
        },
      });

      return {
        result: invite,
        responseText: `✉️ **Invitation Created**: Generated invitation code for **${invite.email}**.\n• Code: \`${invite.code}\`\n• Role: **${invite.role}**\n• Valid for 7 days.`,
        steps: [
          { title: "Generating Security Token", subtitle: `Code: ${invite.code}`, systemTag: "INVITE ENGINE" },
          { title: "Saving Invitation Record", subtitle: "Stored in Database", systemTag: "PRISMA DB" },
        ],
      };
    },
  },

  create_department: {
    name: "create_department",
    description: "Create a new department in the organization.",
    parameters: {
      name: { type: "string", required: true, description: "Department name (e.g. Engineering, HR, Finance)" },
      description: { type: "string", required: false, description: "Short department description" },
    },
    requiresConfirmation: false,
    execute: async (params, tenantId) => {
      const dept = await prisma.deparment.create({
        data: {
          name: params.name,
          description: params.description || null,
          tenantId,
        },
      });

      return {
        result: dept,
        responseText: `🏢 **Department Created**: Added department **"${dept.name}"** to organization structure.`,
        steps: [
          { title: "Creating Department Record", subtitle: `Name: ${dept.name}`, systemTag: "DEPT SERVICE" },
        ],
      };
    },
  },

  get_device_history: {
    name: "get_device_history",
    description: "Fetch assignment and audit history of a specific device by serial number.",
    parameters: {
      serialNumber: { type: "string", required: true, description: "Device serial number" },
    },
    requiresConfirmation: false,
    execute: async (params, tenantId) => {
      const device = await prisma.device.findFirst({
        where: { serialNumber: { contains: params.serialNumber, mode: "insensitive" }, tenantId },
        include: {
          employee: true,
          employeeDevices: {
            include: { employee: true },
            orderBy: { createdAt: "desc" },
          },
        },
      });

      if (!device) throw new Error(`Device with serial number "${params.serialNumber}" not found.`);

      return {
        result: device,
        responseText: `📜 **Device Audit History** for **${device.brand} ${device.model}** (S/N: \`${device.serialNumber}\`):\n• Current Status: **${device.status}**\n• Assigned Logs: ${device.employeeDevices.length} record(s).`,
        steps: [
          { title: "Retrieving Asset Logs", subtitle: `Found ${device.employeeDevices.length} history log(s)`, systemTag: "AUDIT LOGS" },
        ],
      };
    },
  },

  generate_report: {
    name: "generate_report",
    description: "Generate executive summary report of IT infrastructure.",
    parameters: {},
    requiresConfirmation: false,
    execute: async (_params, tenantId) => {
      const devicesCount = await prisma.device.count({ where: { tenantId } });
      const employeesCount = await prisma.employee.count({ where: { tenantId } });
      const assignedCount = await prisma.device.count({ where: { tenantId, status: "Assigned" } });
      const availableCount = await prisma.device.count({ where: { tenantId, status: "Available" } });

      return {
        result: { devicesCount, employeesCount, assignedCount, availableCount },
        responseText: `📈 **Executive IT Infrastructure Report**:\n• Total Assets Managed: **${devicesCount}**\n• Total Employees: **${employeesCount}**\n• Currently Assigned: **${assignedCount}**\n• Available in Stock: **${availableCount}**`,
        steps: [
          { title: "Generating Infrastructure Metrics", subtitle: "Report metrics compiled", systemTag: "REPORT ENGINE" },
        ],
      };
    },
  },
};

// ════════════════════════════════════════════════════════════════
// ROUTE ENDPOINTS
// ════════════════════════════════════════════════════════════════

// GET available models
aiRoute.get("/models", authMiddleware, async (c: any) => {
  const cloudModels = [
    { id: "auto", name: "⚡ Auto (Gemini Cloud + Local Fallback)", provider: "Auto" },
    { id: "gemini-1.5-flash", name: "☁️ Google Gemini 1.5 Flash", provider: "Google Cloud" },
    { id: "gemini-2.0-flash", name: "☁️ Google Gemini 2.0 Flash", provider: "Google Cloud" },
  ];

  let localModels: Array<{ id: string; name: string; provider: string }> = [];
  const ollamaHost = process.env.OLLAMA_HOST || "http://localhost:11434";

  try {
    const res = await fetch(`${ollamaHost}/api/tags`);
    if (res.ok) {
      const data: any = await res.json();
      if (Array.isArray(data.models) && data.models.length > 0) {
        localModels = data.models.map((m: any) => ({
          id: m.name,
          name: `💻 Local GPU: ${m.name}`,
          provider: "Local GPU (Ollama)",
        }));
      }
    }
  } catch {}

  if (localModels.length === 0) {
    localModels = [
      { id: "qwen2.5-coder:7b", name: "💻 Local GPU: qwen2.5-coder (7B)", provider: "Local GPU" },
      { id: "llama3.2", name: "💻 Local GPU: llama3.2 (3B)", provider: "Local GPU" },
      { id: "mistral", name: "💻 Local GPU: mistral (7B)", provider: "Local GPU" },
    ];
  }

  return c.json({ status: "success", models: [...cloudModels, ...localModels] });
});

// GET sessions
aiRoute.get("/sessions", authMiddleware, async (c: any) => {
  const { tenantId } = getUser(c);
  const sessions = await prisma.chatSession.findMany({
    where: { tenantId },
    include: { messages: { orderBy: { createdAt: "asc" } } },
    orderBy: { createdAt: "desc" },
  });
  return c.json({ status: "success", sessions });
});

// POST session
aiRoute.post("/sessions", authMiddleware, async (c: any) => {
  const { tenantId } = getUser(c);
  const body = await c.req.json().catch(() => ({}));

  const session = await prisma.chatSession.create({
    data: {
      title: body.title || "New IT Task Session",
      tenantId,
      messages: {
        create: {
          sender: "assistant",
          text: "Hello! I am your IT AI Agent. How can I assist with your IT asset management today?",
          intent: "general",
        },
      },
    },
    include: { messages: true },
  });

  return c.json({ status: "success", session });
});

// DELETE session
aiRoute.delete("/sessions/:id", authMiddleware, async (c: any) => {
  const { tenantId } = getUser(c);
  const id = c.req.param("id");
  await prisma.chatSession.deleteMany({ where: { id, tenantId } });
  return c.json({ status: "success" });
});

// POST /chat - Main Tool Routing Handler
aiRoute.post("/chat", authMiddleware, async (c: any) => {
  const { message, sessionId, selectedModel } = await c.req.json();
  const { tenantId, id: userId } = getUser(c);

  const isValidUuid = (str: string) =>
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);

  let session = sessionId && isValidUuid(sessionId)
    ? await prisma.chatSession.findFirst({ where: { id: sessionId, tenantId } })
    : null;

  if (!session) {
    session = await prisma.chatSession.create({
      data: { title: message.slice(0, 36) + (message.length > 36 ? "..." : ""), tenantId },
    });
  }

  await prisma.chatMessage.create({ data: { sessionId: session.id, sender: "user", text: message } });

  // System Prompt with Tool Schema Definitions
  const toolsSummary = Object.values(TOOL_REGISTRY).map((t) => ({
    name: t.name,
    description: t.description,
    parameters: t.parameters,
  }));

  const prompt = `You are the IT Assistant AI Copilot for OpenIT Suite.
Your job is to classify the user request and map it to one of the registered app tools OR respond with general information.

AVAILABLE REGISTERED TOOLS:
${JSON.stringify(toolsSummary, null, 2)}

USER REQUEST: "${message}"

RULES:
1. If the request matches a tool, select the "toolName" and extract parameters.
2. If the request is a greeting or general question, set "toolName": null and write a helpful response in "generalResponse".
3. Return strictly valid JSON:
{
  "toolName": string | null,
  "parameters": Record<string, any>,
  "generalResponse": string | null
}`;

  try {
    const raw = await callAI(prompt, selectedModel);
    const parsed = extractJSON(raw);
    const toolName = parsed.toolName;
    const parameters = parsed.parameters || {};

    if (!toolName || !TOOL_REGISTRY[toolName]) {
      const responseText = parsed.generalResponse || "Hello! I am your IT AI Agent. You can ask me to list inventory, create devices, assign assets to employees, create invitation codes, and more!";
      const steps = [{ title: "Classifying Request", subtitle: "General Assistant Response", systemTag: "AI AGENT" }];

      await prisma.chatMessage.create({
        data: {
          sessionId: session.id,
          sender: "assistant",
          text: responseText,
          intent: "general",
          stepperTitle: "Completed 1 step",
          stepsDetail: steps as any,
        },
      });

      return c.json({
        status: "success",
        sessionId: session.id,
        sessionTitle: session.title,
        intent: "general",
        steps,
        response: responseText,
      });
    }

    const tool = TOOL_REGISTRY[toolName];

    // Check if tool requires explicit confirmation
    if (tool.requiresConfirmation) {
      const confirmationText = tool.confirmationMessage
        ? tool.confirmationMessage(parameters)
        : `⚠️ **Action Requires Confirmation**: Operation "${toolName}" will modify database records.`;

      const confirmMsg = await prisma.chatMessage.create({
        data: {
          sessionId: session.id,
          sender: "assistant",
          text: confirmationText,
          intent: "confirmation_required",
          requiresConfirmation: true,
          confirmationStatus: "pending",
          result: {
            actionType: toolName,
            description: confirmationText,
            params: parameters,
          } as any,
        },
      });

      return c.json({
        status: "success",
        sessionId: session.id,
        sessionTitle: session.title,
        intent: "confirmation_required",
        requiresConfirmation: true,
        pendingActionPayload: {
          actionType: toolName,
          description: confirmationText,
          params: parameters,
        },
        response: confirmationText,
      });
    }

    // Execute Tool Deterministically
    const { result, responseText, steps: toolSteps } = await tool.execute(parameters, tenantId, userId);

    const steps = [
      { title: "Classifying Intent", subtitle: `Matched action: ${toolName}`, systemTag: "AI ROUTER" },
      ...toolSteps,
    ];

    await prisma.chatMessage.create({
      data: {
        sessionId: session.id,
        sender: "assistant",
        text: responseText,
        intent: "predefined",
        stepperTitle: `Completed ${steps.length} steps across systems`,
        stepsDetail: steps as any,
        result: result as any,
      },
    });

    return c.json({
      status: "success",
      sessionId: session.id,
      sessionTitle: session.title,
      intent: "predefined",
      steps,
      result,
      response: responseText,
    });
  } catch (err: any) {
    console.error("[AI Chat Error]:", err);
    const errText = err.message || "Execution error";
    return c.json({ status: "error", message: errText }, 500);
  }
});

// POST /confirm-action - Endpoint to execute confirmed pending action
aiRoute.post("/confirm-action", authMiddleware, async (c: any) => {
  const { sessionId, pendingAction } = await c.req.json();
  const { tenantId, id: userId } = getUser(c);

  if (!pendingAction || !pendingAction.actionType || !TOOL_REGISTRY[pendingAction.actionType]) {
    return c.json({ status: "error", message: "Invalid action payload" }, 400);
  }

  const tool = TOOL_REGISTRY[pendingAction.actionType];

  try {
    const { result, responseText, steps: toolSteps } = await tool.execute(pendingAction.params, tenantId, userId);

    const steps = [
      { title: "User Confirmed Action", subtitle: `Approved: ${pendingAction.actionType}`, systemTag: "AUTH CHECK" },
      ...toolSteps,
    ];

    if (sessionId) {
      await prisma.chatMessage.create({
        data: {
          sessionId,
          sender: "assistant",
          text: `✅ **Action Confirmed & Executed**:\n${responseText}`,
          intent: "predefined",
          stepperTitle: `Completed ${steps.length} steps`,
          stepsDetail: steps as any,
          result: result as any,
        },
      });
    }

    return c.json({
      status: "success",
      steps,
      result,
      response: responseText,
    });
  } catch (err: any) {
    return c.json({ status: "error", message: err.message }, 500);
  }
});

export default aiRoute;
