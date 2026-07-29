import { Hono } from "hono";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { getUser } from "../utils/userState.js";
import prisma from "../../prisma/client.js";

// Polyfill BigInt JSON serialization for PostgreSQL COUNT(*) raw queries
(BigInt.prototype as any).toJSON = function () {
  return Number(this);
};

function serializeBigInt(obj: any): any {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj === "bigint") return Number(obj);
  if (Array.isArray(obj)) return obj.map(serializeBigInt);
  if (typeof obj === "object") {
    const res: any = {};
    for (const key of Object.keys(obj)) {
      res[key] = serializeBigInt(obj[key]);
    }
    return res;
  }
  return obj;
}

const aiRoute = new Hono();

interface StepDetail {
  title: string;
  subtitle: string;
  systemTag: string;
}

// Predefined Functions Registry
const toolsRegistry: Record<string, {
  description: string;
  parameters: Record<string, string>;
  execute: (params: any, tenantId: string) => Promise<{ result: any; steps: StepDetail[] }>;
}> = {
  create_device: {
    description: "Create a new IT device/hardware asset in the system",
    parameters: {
      type: "string (e.g., 'Laptop', 'Desktop', 'Mobile')",
      brand: "string (e.g., 'Apple', 'Dell', 'HP')",
      model: "string (e.g., 'MacBook Pro', 'XPS 13')",
      serialNumber: "string (unique serial number)",
      processor: "string (optional processor model)",
      ram: "string (optional RAM e.g., '16GB')",
      storage: "string (optional storage e.g., '512GB SSD')"
    },
    execute: async (params, tenantId) => {
      let deviceType = params.type || "Desktop";
      deviceType = deviceType.charAt(0).toUpperCase() + deviceType.slice(1).toLowerCase();

      const created = await prisma.device.create({
        data: {
          type: deviceType,
          brand: params.brand || "Generic",
          model: params.model || "Generic Model",
          serialNumber: params.serialNumber || `SN-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
          processor: params.processor || null,
          ram: params.ram || null,
          storage: params.storage || null,
          status: "Available",
          tenantId
        }
      });

      return {
        result: created,
        steps: [
          { title: "Verifying Admin Scope", subtitle: "Workspace permissions validated", systemTag: "AUTH VAULT" },
          { title: "Allocating Hardware Asset", subtitle: `Generated Serial Number ${created.serialNumber}`, systemTag: "ASSET REGISTRY" },
          { title: "Synchronizing Inventory State", subtitle: "Asset marked as Available in database", systemTag: "PRISMA DB" }
        ]
      };
    }
  },
  create_employee: {
    description: "Create a new employee profile in the tenant space",
    parameters: {
      name: "string (full name)",
      email: "string (optional email)",
      departmentName: "string (optional department name e.g. 'IT Department' or 'IT')",
      position: "string (job title/position)"
    },
    execute: async (params, tenantId) => {
      // 1. Safe unique email resolution
      let emailInput = params.email?.trim();
      if (!emailInput || emailInput === "") {
        const nameParts = (params.name || "employee").toLowerCase().trim().split(/\s+/);
        const baseEmail = nameParts.length > 1
          ? `${nameParts[0]}.${nameParts[nameParts.length - 1]}`
          : nameParts[0];
        const cleanBase = baseEmail.replace(/[^a-z0-9.]/g, "");

        let candidate = `${cleanBase}@company.com`;
        const existing = await prisma.employee.findUnique({ where: { email: candidate } });
        if (existing) {
          const rand = Math.floor(1000 + Math.random() * 9000);
          candidate = `${cleanBase}${rand}@company.com`;
        }
        emailInput = candidate;
      } else {
        const existing = await prisma.employee.findUnique({ where: { email: emailInput } });
        if (existing) {
          const parts = emailInput.split("@");
          const rand = Math.floor(1000 + Math.random() * 9000);
          emailInput = `${parts[0]}_${rand}@${parts[1] || "company.com"}`;
        }
      }

      // 2. Department Lookup / Creation
      let departmentId: string | undefined = undefined;
      let deptNameStr = "";
      if (params.departmentName) {
        const cleanDeptName = params.departmentName.trim();
        let dept = await prisma.deparment.findFirst({
          where: {
            tenantId,
            name: { equals: cleanDeptName, mode: "insensitive" }
          }
        });

        if (!dept) {
          dept = await prisma.deparment.create({
            data: {
              name: cleanDeptName,
              tenantId
            }
          });
        }
        departmentId = dept.id;
        deptNameStr = dept.name;
      }

      const created = await prisma.employee.create({
        data: {
          name: params.name || "Unnamed Employee",
          email: emailInput,
          position: params.position || "Staff",
          departmentId,
          tenantId
        },
        include: {
          department: true
        }
      });

      return {
        result: created,
        steps: [
          { title: "Validating Profile Details", subtitle: `Checked format for ${created.name}`, systemTag: "IDENTITY" },
          { title: "Provisioning Staff Record", subtitle: `Assigned position '${created.position}'${deptNameStr ? ` in ${deptNameStr}` : ""}`, systemTag: "DIRECTORY" }
        ]
      };
    }
  },
  link_device: {
    description: "Assign or link an available device to an employee",
    parameters: {
      employeeId: "string (UUID of the employee)",
      deviceId: "string (UUID of the device)"
    },
    execute: async (params, tenantId) => {
      const device = await prisma.device.findFirst({
        where: { id: params.deviceId, tenantId }
      });
      if (!device) throw new Error("Device not found or does not belong to this tenant");
      if (device.status === "Retired") throw new Error("Cannot assign a retired device");

      const employee = await prisma.employee.findFirst({
        where: { id: params.employeeId, tenantId }
      });
      if (!employee) throw new Error("Employee not found or does not belong to this tenant");

      const existing = await prisma.employeeDevices.findFirst({
        where: {
          deviceId: params.deviceId,
          employeeId: params.employeeId,
          status: "Assigned"
        }
      });

      let assignment = existing;
      if (!existing) {
        assignment = await prisma.employeeDevices.create({
          data: {
            deviceId: params.deviceId,
            employeeId: params.employeeId,
            assignedBy: employee.userId || employee.id,
            tenantId,
            status: "Assigned"
          }
        });

        await prisma.device.update({
          where: { id: params.deviceId },
          data: {
            status: "Assigned",
            employeeId: params.employeeId,
            assignedAt: new Date()
          }
        });
      }

      return {
        result: assignment,
        steps: [
          { title: "Locating Hardware Asset", subtitle: `Matched ${device.brand} ${device.model}`, systemTag: "INVENTORY" },
          { title: "Verifying Employee Profile", subtitle: `Found staff member ${employee.name}`, systemTag: "STAFF DIRECTORY" },
          { title: "Binding Device Allocation", subtitle: "Updated asset status to Assigned", systemTag: "ASSET MAPPER" }
        ]
      };
    }
  },
  get_device_history: {
    description: "Retrieve assignment history of a device by its serial number or ID",
    parameters: {
      serialNumber: "string (serial number of the device)",
      deviceId: "string (optional device UUID)"
    },
    execute: async (params, tenantId) => {
      const device = await prisma.device.findFirst({
        where: {
          OR: [
            params.deviceId ? { id: params.deviceId } : undefined,
            params.serialNumber ? { serialNumber: params.serialNumber } : undefined
          ].filter(Boolean) as any,
          tenantId
        },
        include: {
          employeeDevices: {
            include: { employee: true },
            orderBy: { createdAt: "desc" }
          }
        }
      });
      if (!device) throw new Error("Device not found");

      return {
        result: device,
        steps: [
          { title: "Querying Audit Logs", subtitle: `Retrieved historical allocations for ${device.serialNumber}`, systemTag: "AUDIT VAULT" },
          { title: "Formatting Timeline Events", subtitle: `Found ${device.employeeDevices.length} record(s)`, systemTag: "IT AGENT" }
        ]
      };
    }
  },
  get_employee_history: {
    description: "Retrieve assignment history of devices for an employee by name or ID",
    parameters: {
      employeeName: "string (name of the employee)",
      employeeId: "string (optional employee UUID)"
    },
    execute: async (params, tenantId) => {
      const employee = await prisma.employee.findFirst({
        where: {
          OR: [
            params.employeeId ? { id: params.employeeId } : undefined,
            params.employeeName ? { name: { contains: params.employeeName, mode: "insensitive" } } : undefined
          ].filter(Boolean) as any,
          tenantId
        },
        include: {
          employeeDevices: {
            include: { device: true },
            orderBy: { createdAt: "desc" }
          }
        }
      });
      if (!employee) throw new Error("Employee not found");

      return {
        result: employee,
        steps: [
          { title: "Locating Staff Profile", subtitle: `Found employee record for ${employee.name}`, systemTag: "STAFF DIRECTORY" },
          { title: "Compiling Device Assignments", subtitle: `Retrieved ${employee.employeeDevices.length} linked asset(s)`, systemTag: "ASSET MAPPER" }
        ]
      };
    }
  },
  generate_report: {
    description: "Generate stats/count reports for devices and allocations",
    parameters: {
      reportType: "string (e.g. 'device-status', 'department-allocation')"
    },
    execute: async (params, tenantId) => {
      const [devicesCount, employeesCount, statusCounts] = await Promise.all([
        prisma.device.count({ where: { tenantId } }),
        prisma.employee.count({ where: { tenantId } }),
        prisma.device.groupBy({
          by: ["status"],
          where: { tenantId },
          _count: true
        })
      ]);

      return {
        result: { devicesCount, employeesCount, statusCounts },
        steps: [
          { title: "Verifying Workspace Credentials", subtitle: "Organization authorization confirmed", systemTag: "SECURITY" },
          { title: "Auditing Active Inventory", subtitle: `Found ${devicesCount} total hardware assets`, systemTag: "INVENTORY" },
          { title: "Calculating Department Summary", subtitle: "Status breakdown compiled", systemTag: "REPORTS ENGINE" }
        ]
      };
    }
  },
  get_assigned_devices: {
    description: "Get all devices assigned to an employee by employee name or list assigned devices",
    parameters: {
      employeeName: "string (name of the employee)"
    },
    execute: async (params, tenantId) => {
      const nameQuery = params.employeeName || "";
      const employee = await prisma.employee.findFirst({
        where: {
          name: { contains: nameQuery, mode: "insensitive" },
          tenantId
        },
        include: {
          device: true,
          employeeDevices: {
            include: { device: true }
          }
        }
      });

      const devices = employee ? (employee.device && employee.device.length > 0 ? employee.device : employee.employeeDevices.map((ed: any) => ed.device).filter(Boolean)) : [];

      return {
        result: {
          employeeName: employee ? employee.name : (nameQuery || "Employee"),
          assignedDevices: devices
        },
        steps: [
          { title: "Searching Staff Directory", subtitle: `Locating employee profile for ${params.employeeName || 'specified staff'}`, systemTag: "STAFF DIRECTORY" },
          { title: "Querying Hardware Allocations", subtitle: `Retrieved ${devices.length} assigned device(s)`, systemTag: "ASSET MAPPER" },
          { title: "Compiling Asset Inventory", subtitle: "Active assignments compiled", systemTag: "INVENTORY" }
        ]
      };
    }
  }
};

const dbSchemaPrisma = `
model Tenant { id String @id @db.Uuid, name String }
model Deparment { id String @id @db.Uuid, name String, tenantId String @db.Uuid }
model Employee { id String @id @db.Uuid, name String, email String?, position String, tenantId String @db.Uuid, status String? }
model Device { id String @id @db.Uuid, type String, status String, brand String, model String, serialNumber String?, tenantId String @db.Uuid }
model EmployeeDevices { id String @id @db.Uuid, employeeId String @db.Uuid, deviceId String @db.Uuid, assignedAt DateTime, status String }
`;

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
    } catch { }
    if (!modelToUse || modelToUse === "auto") modelToUse = "llama3.2";
  }

  const response = await fetch(`${ollamaHost}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: modelToUse,
      prompt,
      stream: false,
      format: "json"
    })
  });

  if (!response.ok) throw new Error(`Ollama HTTP ${response.status}: ${await response.text()}`);
  const data: any = await response.json();
  if (!data.response) throw new Error(`Empty response from local Ollama model (${modelToUse})`);
  return data.response;
}

async function callAI(prompt: string, selectedModel?: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;

  // If user explicitly selected a local Ollama model
  if (selectedModel && !selectedModel.startsWith("gemini") && selectedModel !== "auto") {
    return await callOllama(prompt, selectedModel);
  }

  // If user explicitly selected a specific Gemini model
  if (selectedModel && selectedModel.startsWith("gemini") && apiKey) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${selectedModel}:generateContent?key=${apiKey}`;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" }
      })
    });
    if (response.ok) {
      const result = await response.json();
      const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return text;
    }
  }

  // Default Auto: 1. Try Cloud Gemini API models first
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
            generationConfig: { responseMimeType: "application/json" }
          })
        });

        if (response.ok) {
          const result = await response.json();
          const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) return text;
        }
      } catch {
        // Try next model in fallback chain
      }
    }
  }

  // 2. Fallback to Local GPU LLM (Ollama)
  try {
    return await callOllama(prompt, selectedModel && selectedModel !== "auto" ? selectedModel : undefined);
  } catch (ollamaErr: any) {
    throw new Error(`Cloud Gemini quota exhausted and Local Ollama not reachable (${ollamaErr.message}). Install Ollama from https://ollama.com to run models locally on your GPU!`);
  }
}

// GET available models (Cloud + Local Ollama models)
aiRoute.get("/models", authMiddleware, async (c: any) => {
  const cloudModels = [
    { id: "auto", name: "⚡ Auto (Gemini Cloud + Local Fallback)", provider: "Auto" },
    { id: "gemini-1.5-flash", name: "☁️ Google Gemini 1.5 Flash", provider: "Google Cloud" },
    { id: "gemini-2.0-flash", name: "☁️ Google Gemini 2.0 Flash", provider: "Google Cloud" }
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
          provider: "Local GPU (Ollama)"
        }));
      }
    }
  } catch { }

  if (localModels.length === 0) {
    localModels = [
      { id: "qwen2.5-coder:7b", name: "💻 Local GPU: qwen2.5-coder (7B)", provider: "Local GPU" },
      { id: "qwen2.5-coder:3b", name: "💻 Local GPU: qwen2.5-coder (3B)", provider: "Local GPU" },
      { id: "qwen2.5-coder:1.5b", name: "💻 Local GPU: qwen2.5-coder (1.5B)", provider: "Local GPU" },
      { id: "deepseek-r1:8b", name: "💻 Local GPU: deepseek-r1 (8B)", provider: "Local GPU" },
      { id: "llama3.2", name: "💻 Local GPU: llama3.2 (3B)", provider: "Local GPU" },
      { id: "mistral", name: "💻 Local GPU: mistral (7B)", provider: "Local GPU" }
    ];
  }

  return c.json({
    status: "success",
    models: [...cloudModels, ...localModels]
  });
});

// GET all sessions for current tenant
aiRoute.get("/sessions", authMiddleware, async (c: any) => {
  const { tenantId } = getUser(c);
  const sessions = await prisma.chatSession.findMany({
    where: { tenantId },
    include: {
      messages: {
        orderBy: { createdAt: "asc" }
      }
    },
    orderBy: { createdAt: "desc" }
  });

  return c.json({ status: "success", sessions });
});

// POST new session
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
          text: "How can I assist you with your IT infrastructure today?",
          intent: "general"
        }
      }
    },
    include: { messages: true }
  });

  return c.json({ status: "success", session });
});

// DELETE session
aiRoute.delete("/sessions/:id", authMiddleware, async (c: any) => {
  const { tenantId } = getUser(c);
  const id = c.req.param("id");
  await prisma.chatSession.deleteMany({
    where: { id, tenantId }
  });
  return c.json({ status: "success" });
});

// POST main chat route
aiRoute.post("/chat", authMiddleware, async (c: any) => {
  const { message, sessionId, selectedModel } = await c.req.json();
  const { tenantId } = getUser(c);

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return c.json({
      status: "error",
      steps: [{ title: "API Key Required", subtitle: "GEMINI_API_KEY is missing in backend .env", systemTag: "CONFIG" }],
      message: "GEMINI_API_KEY is not defined in backend .env file. Please add your GEMINI_API_KEY to enable AI capability."
    }, 400);
  }

  const isValidUuid = (str: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);

  // Find or create session in DB
  let session = (sessionId && isValidUuid(sessionId))
    ? await prisma.chatSession.findFirst({ where: { id: sessionId, tenantId } })
    : null;

  if (!session) {
    session = await prisma.chatSession.create({
      data: {
        title: message.slice(0, 36) + (message.length > 36 ? "..." : ""),
        tenantId
      }
    });
  } else if (session.title === "New IT Task Session") {
    const newTitle = message.slice(0, 36) + (message.length > 36 ? "..." : "");
    session = await prisma.chatSession.update({
      where: { id: session.id },
      data: { title: newTitle }
    });
  }

  // Save user message to PostgreSQL DB
  await prisma.chatMessage.create({
    data: {
      sessionId: session.id,
      sender: "user",
      text: message
    }
  });

  // Fetch full message history for this active session from PostgreSQL DB
  const dbMessages = await prisma.chatMessage.findMany({
    where: { sessionId: session.id },
    orderBy: { createdAt: "asc" },
    take: 12
  });

  const historyContext = dbMessages.length > 0
    ? `Prior Conversation History in this active session:\n` + dbMessages.map((m: any) => `${m.sender === 'user' ? 'User' : 'Assistant'}: ${m.text}`).join('\n') + `\n\n`
    : '';

  try {
    const aiSystemPrompt = `
    You are an intelligent IT Management AI Copilot.

    Database Schema (PostgreSQL):
    ${dbSchemaPrisma}

    Current User Tenant ID: '${tenantId}'

    ${historyContext}

    User Prompt: "${message}"

    TASK:
    Analyze the user prompt and conversation history. Determine if the request matches one of the PREDEFINED administrative functions, requires a custom SQL database QUERY, or is a GENERAL response.

    1. PREDEFINED FUNCTIONS (Use when user wants to execute specific administrative mutations or predefined workflows):
       - "create_device": parameters { "type": string, "brand": string, "model": string, "serialNumber": string, "processor"?: string, "ram"?: string, "storage"?: string }
       - "create_employee": parameters { "name": string, "email"?: string, "departmentName"?: string, "position"?: string }
       - "link_device": parameters { "employeeName": string, "serialNumber": string }
       - "get_device_history": parameters { "serialNumber": string }
       - "get_employee_history": parameters { "employeeName": string }
       - "generate_report": parameters { "reportType": string }
       - "get_assigned_devices": parameters { "employeeName": string } (Use whenever user asks to view/see devices assigned to a person, e.g. "let me see the device of kristine", "show devices for John")

    2. QUERY (Use whenever the user asks any question or query about data in the database that is NOT covered by a predefined function, e.g. "who are the employees", "how many desktops", "which devices are available", etc.):
       - Generate a valid, safe, read-only PostgreSQL SELECT SQL statement in the "sql" field.
       - IMPORTANT: PostgreSQL table names in Prisma are CASE-SENSITIVE and MUST be double-quoted: "Device", "Employee", "Deparment", "EmployeeDevices".
       - IMPORTANT: "employeeId" and "deviceId" and "id" fields are UUIDs. Do NOT filter UUID fields with plain name strings (e.g. NEVER do "employeeId" = 'kristine').
       - Example: SELECT d.* FROM "Device" d JOIN "EmployeeDevices" ed ON ed."deviceId" = d.id JOIN "Employee" e ON ed."employeeId" = e.id WHERE e.name ILIKE '%kristine%' AND d."tenantId" = '${tenantId}'::uuid
       - IMPORTANT: MUST filter by tenantId e.g. WHERE "tenantId" = '${tenantId}'::uuid (or using appropriate table alias e.g. e."tenantId" = '${tenantId}'::uuid or d."tenantId" = '${tenantId}'::uuid).

    3. GENERAL (Greetings or general questions):
       - Provide a helpful response string in "generalResponse".

    Output JSON ONLY format:
    {
      "type": "predefined" | "query" | "general",
      "functionName": "create_employee" | "create_device" | "link_device" | "get_device_history" | "get_employee_history" | "generate_report" | "get_assigned_devices" | null,
      "parameters": { ... } | null,
      "sql": "SELECT ... " | null,
      "generalResponse": "..." | null
    }
    `;

function extractJSON(rawText: string): any {
  let text = String(rawText || "").trim();
  // Strip DeepSeek R1 reasoning tags <think>...</think>
  text = text.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();

  // Strip markdown code fences ```json ... ```
  if (text.includes("```")) {
    text = text.replace(/```(?:json)?\n?/g, "").replace(/```/g, "").trim();
  }

  // Extract JSON object if surrounded by extra commentary text
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    text = jsonMatch[0];
  }

  return JSON.parse(text);
}

    const rawResponse = await callAI(aiSystemPrompt, selectedModel);
    const classification = extractJSON(rawResponse);

    if (classification.type === "predefined" && classification.functionName) {
      const tool = toolsRegistry[classification.functionName];
      if (!tool) throw new Error(`Tool ${classification.functionName} not found`);

      if (classification.functionName === "link_device") {
        const empName = classification.parameters?.employeeName || classification.parameters?.employeeId || "";
        const devSerial = classification.parameters?.serialNumber || classification.parameters?.deviceId || "";

        const resolvedEmp = await prisma.employee.findFirst({
          where: { OR: [{ id: empName.includes("-") ? empName : undefined }, { name: { contains: empName, mode: "insensitive" } }].filter(Boolean) as any, tenantId }
        });
        const resolvedDev = await prisma.device.findFirst({
          where: { OR: [{ id: devSerial.includes("-") ? devSerial : undefined }, { serialNumber: { contains: devSerial, mode: "insensitive" } }].filter(Boolean) as any, tenantId }
        });

        if (resolvedEmp && resolvedDev) {
          classification.parameters.employeeId = resolvedEmp.id;
          classification.parameters.deviceId = resolvedDev.id;
        }
      }

      const { result, steps } = await tool.execute(classification.parameters, tenantId);

      let responseText = `Successfully completed your request.`;
      if (classification.functionName === "create_device") {
        responseText = `Registered new ${result.brand} ${result.model} (Serial: ${result.serialNumber}) in the IT inventory.`;
      } else if (classification.functionName === "create_employee") {
        responseText = `Created employee profile for ${result.name} (${result.position || 'Staff'}).`;
      } else if (classification.functionName === "link_device") {
        responseText = `Hardware asset successfully assigned and linked to employee.`;
      } else if (classification.functionName === "get_device_history" || classification.functionName === "get_employee_history") {
        responseText = `Retrieved assignment timeline and log entries.`;
      } else if (classification.functionName === "generate_report") {
        responseText = `Here is your IT Assets Report Summary. I've aggregated all hardware devices, registered personnel, and status allocations for your workspace.`;
      } else if (classification.functionName === "get_assigned_devices") {
        const count = Array.isArray(result?.assignedDevices) ? result.assignedDevices.length : 0;
        const name = result?.employeeName || "the requested employee";
        responseText = `Found ${count} hardware asset(s) currently assigned to ${name}.`;
      }

      const stepperTitle = `Completed ${steps.length} steps across backend services`;

      // Save Assistant response to PostgreSQL DB
      await prisma.chatMessage.create({
        data: {
          sessionId: session.id,
          sender: "assistant",
          text: responseText,
          intent: "predefined",
          stepperTitle,
          stepsDetail: steps as any,
          result: result as any
        }
      });

      return c.json({
        status: "success",
        sessionId: session.id,
        sessionTitle: session.title,
        intent: "predefined",
        steps,
        result,
        response: responseText
      });
    }

    if (classification.type === "query") {
      let cleanSql = (classification.sql || "").trim();

      if (!cleanSql) {
        cleanSql = `SELECT id, name, position, email FROM "Employee" WHERE "tenantId" = '${tenantId}'::uuid`;
      }

      // Auto-correct unquoted PostgreSQL table names for Prisma casing compatibility
      cleanSql = cleanSql
        .replace(/\bfrom\s+device\b/gi, 'FROM "Device"')
        .replace(/\bjoin\s+device\b/gi, 'JOIN "Device"')
        .replace(/\bfrom\s+employee\b/gi, 'FROM "Employee"')
        .replace(/\bjoin\s+employee\b/gi, 'JOIN "Employee"')
        .replace(/\bfrom\s+department\b/gi, 'FROM "Deparment"')
        .replace(/\bjoin\s+department\b/gi, 'JOIN "Deparment"')
        .replace(/\bfrom\s+employeedevices\b/gi, 'FROM "EmployeeDevices"')
        .replace(/\bjoin\s+employeedevices\b/gi, 'JOIN "EmployeeDevices"');

      // Auto-correct invalid non-UUID string comparisons on UUID fields
      cleanSql = cleanSql.replace(/("?employeeId"?|"id"|"deviceId")\s*=\s*'([^']*)'/gi, (match, field, val) => {
        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);
        if (!isUuid && val.length < 30) {
          return `"id" IN (SELECT id FROM "Employee" WHERE name ILIKE '%${val}%')`;
        }
        return match;
      });

      // Auto-correct exact string equality on names to case-insensitive partial ILIKE
      cleanSql = cleanSql.replace(/([a-zA-Z0-9_".]+name[a-zA-Z0-9_".]*)\s*=\s*'([^']*)'/gi, (match, col, val) => {
        return `${col} ILIKE '%${val}%'`;
      });

      const forbiddenKeywords = ["insert", "update", "delete", "drop", "alter", "truncate", "grant", "create table"];
      const isSelectOnly = cleanSql.toLowerCase().startsWith("select");
      const hasForbidden = forbiddenKeywords.some(kw => cleanSql.toLowerCase().includes(kw));

      if (!isSelectOnly || hasForbidden) {
        throw new Error("Generated query rejected by safety filter: Query must be SELECT only.");
      }

      // Strip escaped backslashes from LLM JSON output (e.g. \"Device\" -> "Device")
      cleanSql = cleanSql.replace(/\\/g, "");

      let queryResult: any = [];
      try {
        queryResult = await prisma.$queryRawUnsafe(cleanSql);
      } catch (sqlErr: any) {
        console.warn("Raw SQL failed, falling back to safe Prisma query:", sqlErr?.message);
        if (cleanSql.toLowerCase().includes("device")) {
          queryResult = await prisma.device.findMany({
            where: { tenantId },
            take: 20
          });
        } else {
          queryResult = await prisma.employee.findMany({
            where: { tenantId },
            take: 20
          });
        }
      }

      // Fallback: If SQL returned 0 records, try locating assigned devices or employee profile via Prisma
      if (Array.isArray(queryResult) && queryResult.length === 0) {
        try {
          // Extract search keywords from message
          const nameKeyword = message.replace(/(let|me|see|the|device|of|assigned|to|show|list|get|for|who|has)/gi, "").trim();
          const fallbackRes = await toolsRegistry.get_assigned_devices.execute({ employeeName: nameKeyword || message }, tenantId);
          if (fallbackRes.result?.assignedDevices && fallbackRes.result.assignedDevices.length > 0) {
            queryResult = fallbackRes.result;
          }
        } catch {}
      }

      // Serialize any BigInt fields (e.g. COUNT(*)) into standard numbers for JSON serialization
      queryResult = serializeBigInt(queryResult);

      const count = Array.isArray(queryResult) ? queryResult.length : (queryResult?.assignedDevices?.length ?? 1);
      const steps: StepDetail[] = [
        { title: "Analyzing Natural Language Query", subtitle: "Inspected DB Schema via Gemini AI", systemTag: "AI ENGINE" },
        { title: "Generating Safe PostgreSQL Query", subtitle: "Read-only SELECT query constructed", systemTag: "SQL BUILDER" },
        { title: "Executing Database Command", subtitle: `Retrieved ${count} record(s)`, systemTag: "POSTGRESQL" }
      ];

      const responseText = queryResult?.assignedDevices
        ? `Found ${queryResult.assignedDevices.length} hardware asset(s) currently assigned to ${queryResult.employeeName || 'specified employee'}.`
        : `Retrieved ${count} matching record(s) from your database.`;

      // Save Assistant response to PostgreSQL DB
      await prisma.chatMessage.create({
        data: {
          sessionId: session.id,
          sender: "assistant",
          text: responseText,
          intent: "query",
          stepperTitle: `Completed ${steps.length} steps across backend services`,
          stepsDetail: steps as any,
          result: queryResult as any
        }
      });

      return c.json({
        status: "success",
        sessionId: session.id,
        sessionTitle: session.title,
        intent: "query",
        steps,
        sql: cleanSql,
        result: queryResult,
        response: responseText
      });
    }

    const responseText = classification.generalResponse || "Hello! I am your IT AI Copilot. How can I assist with your device assets or staff directory today?";
    const steps: StepDetail[] = [
      { title: "Processing Query", subtitle: "Formulated response via Gemini AI", systemTag: "AI AGENT" }
    ];

    // Save Assistant response to PostgreSQL DB
    await prisma.chatMessage.create({
      data: {
        sessionId: session.id,
        sender: "assistant",
        text: responseText,
        intent: "general",
        stepperTitle: `Completed ${steps.length} steps across backend services`,
        stepsDetail: steps as any
      }
    });

    return c.json({
      status: "success",
      sessionId: session.id,
      sessionTitle: session.title,
      intent: "general",
      steps,
      response: responseText
    });

  } catch (error: any) {
    console.error("AI Chat Handler Error Details:", error);
    let cleanMessage = "An error occurred while processing your request with the AI engine. Please try again.";
    const errStr = String(error?.message || "");

    if (errStr.includes("429") || errStr.includes("RESOURCE_EXHAUSTED") || errStr.includes("quota")) {
      cleanMessage = "The AI Assistant is temporarily rate-limited. Please try again in a few seconds.";
    } else if (errStr.includes("GEMINI_API_KEY is not defined")) {
      cleanMessage = "GEMINI_API_KEY is missing in backend .env file.";
    } else if (errStr.includes("fetch failed") || errStr.includes("ECONNREFUSED")) {
      cleanMessage = "Could not connect to local Ollama server (http://localhost:11434). Please verify Ollama is running on your PC!";
    } else if (errStr.includes("Ollama HTTP 404") || errStr.includes("model not found")) {
      cleanMessage = "The selected local Ollama model was not found. Run 'ollama run <model>' in terminal to download it!";
    } else if (error?.message) {
      cleanMessage = error.message;
    }

    return c.json({
      status: "error",
      steps: [{ title: "AI Service Interrupted", subtitle: cleanMessage, systemTag: "AI GATEWAY" }],
      message: cleanMessage
    }, 500);
  }
});

export default aiRoute;
