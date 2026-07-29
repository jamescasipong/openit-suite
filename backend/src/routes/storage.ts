import { Hono } from "hono";
import { StorageService } from "../services/storageService.js";
import { verifyToken } from "../utils/jwtUtils.js";
import { getCookie } from "hono/cookie";
import { COOKIE_NAME } from "../config/envSettings.js";
import { getUser } from "../utils/userState.js";
import employeeDeviceRoute from "./employeeDevice.js";
import { retrieveEmployeeDevices } from "../services/empDeviceServices.js";
import JSZip from "jszip"

const storageRoute = new Hono();

// Upload PDF endpoint
storageRoute.post("/upload/pdf", async (c) => {
  try {
    // Verify authentication
    const token = getCookie(c, COOKIE_NAME);
    if (!token) {
      return c.json({ error: "Authentication required" }, 401);
    }

    const decoded = await verifyToken(token);
    if (!decoded) {
      return c.json({ error: "Invalid token" }, 401);
    }

    const body = await c.req.json();
    const { pdfDataUri, fileName } = body;

    if (!pdfDataUri || !fileName) {
      return c.json(
        {
          error: "Missing required fields: pdfDataUri and fileName",
        },
        400
      );
    }

    const result = await StorageService.uploadPDF(pdfDataUri, fileName);

    if (result.error) {
      console.error("Error uploading PDF:", result.error);
      return c.json({ error: result.error }, 500);
    }

    return c.json({
      url: result.url,
      message: "PDF uploaded successfully",
    });
  } catch (error) {
    console.error("Error uploading PDF:", error);
    return c.json(
      {
        error: "Internal server error",
      },
      500
    );
  }
});

// Upload image endpoint
storageRoute.post("/upload/image", async (c) => {
  try {
    // Verify authentication
    const token = getCookie(c, COOKIE_NAME);
    if (!token) {
      return c.json({ error: "Authentication required" }, 401);
    }

    const decoded = await verifyToken(token);
    if (!decoded) {
      return c.json({ error: "Invalid token" }, 401);
    }

    const body = await c.req.json();
    const { imageDataUri, fileName } = body;

    if (!imageDataUri || !fileName) {
      return c.json(
        {
          error: "Missing required fields: imageDataUri and fileName",
        },
        400
      );
    }

    const result = await StorageService.uploadImage(imageDataUri, fileName);

    if (result.error) {
      return c.json({ error: result.error }, 500);
    }

    return c.json({
      url: result.url,
      message: "Image uploaded successfully",
    });
  } catch (error) {
    console.error("Error uploading image:", error);
    return c.json(
      {
        error: "Internal server error",
      },
      500
    );
  }
});

// Retrieve PDF endpoint
storageRoute.get("/retrieve/pdf/:fileName", async (c) => {
  try {
    // Verify authentication
    const token = getCookie(c, COOKIE_NAME);
    if (!token) {
      return c.json({ error: "Authentication required" }, 401);
    }

    const decoded = await verifyToken(token);
    if (!decoded) {
      return c.json({ error: "Invalid token" }, 401);
    }

    const fileName = c.req.param("fileName");
    if (!fileName) {
      return c.json({ error: "fileName parameter required" }, 400);
    }

    const result = await StorageService.retrievePDF(fileName);

    if (result.error) {
      console.error("Error retrieving PDF:", result.error);
      return c.json({ error: result.error }, 500);
    }

    return c.json({ url: result.url });
  } catch (error) {
    console.error("Error retrieving PDF:", error);
    return c.json(
      {
        error: "Internal server error",
      },
      500
    );
  }
});

// Retrieve image endpoint
storageRoute.get("/retrieve/image/:fileName", async (c) => {
  try {
    // Verify authentication
    const token = getCookie(c, COOKIE_NAME);
    if (!token) {
      return c.json({ error: "Authentication required" }, 401);
    }

    const decoded = await verifyToken(token);
    if (!decoded) {
      return c.json({ error: "Invalid token" }, 401);
    }

    const fileName = c.req.param("fileName");
    if (!fileName) {
      return c.json({ error: "fileName parameter required" }, 400);
    }

    const result = await StorageService.retrieveImage(fileName);

    if (result.error) {
      return c.json({ error: result.error }, 500);
    }

    return c.json({ url: result.url });
  } catch (error) {
    console.error("Error retrieving image:", error);
    return c.json(
      {
        error: "Internal server error",
      },
      500
    );
  }
});

storageRoute.get("/download/all", async (c) => {
  try {
    // ✅ Authenticate user
    const { tenantId } = getUser(c)
    const token = getCookie(c, COOKIE_NAME)

    if (!token) {
      return c.json({ error: "Authentication required" }, 401)
    }

    const decoded = await verifyToken(token)
    if (!decoded) {
      return c.json({ error: "Invalid token" }, 401)
    }

    // ✅ Retrieve employee devices
    const employeeDevices = await retrieveEmployeeDevices(tenantId)

    // ✅ Create ZIP
    const zip = new JSZip()

    for (const device of employeeDevices) {
      const filePath = `${device.pdfUrl}`
      const result = await StorageService.retrievePDF(filePath)

      if (result.error || !result.url) {
        console.error(`❌ Failed to download ${filePath}:`, result.error)
        continue
      }

      // ✅ Fetch the PDF file from the URL and convert to buffer
      const response = await fetch(result.url)
      if (!response.ok) {
        console.error(`❌ Failed to fetch PDF from ${result.url}:`, response.statusText)
        continue
      }
      const arrayBuffer = await response.arrayBuffer()
      const buffer = Buffer.from(arrayBuffer) 

      // ✅ Add file to zip with just the filename (no folders)
      if (typeof device.pdfUrl === "string" && device.pdfUrl) {
        zip.file(device.pdfUrl, buffer)
      }
    }

    // ✅ Generate zip as a buffer
    const zipBuffer = await zip.generateAsync({ type: "nodebuffer" })

    // ✅ Send zip to client
    return new Response(new Uint8Array(zipBuffer), {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="employee-pdfs.zip"`,
      },
    })
  } catch (error) {
    console.error("🔥 Internal error:", error)
    return c.json({ error: "Internal server error" }, 500)
  }
})


export default storageRoute;
