import { Hono } from "hono";
import {
  createSignFormSession,
  deleteSignFormSession,
  retrieveSignFormSessionById,
  retrieveSignFormSessions,
  updateSignFormSession,
  sendSignatureReminder,
} from "../../src/services/signFormSessionServices.js";
import { getUser } from "../utils/userState.js";

const signFormSessionRoute = new Hono();

// This route is used to create a new sign form session
// It requires authentication and returns the created session details
signFormSessionRoute.post("/", async (c: any) => {
  const body = await c.req.json();
  const { tenantId, id } = getUser(c);

  console.log("signFormSessionRoute", { body, tenantId });

  try {
    const signFormSession = await createSignFormSession(tenantId, body, id);

    return c.json({
      status: "success",
      message: "Sign form session created successfully",
      data: signFormSession,
    });
  } catch (e: any) {
    console.error("signFormSessionRoute error", e.message);
    console.error("signFormSessionRoute error", e);

    return c.json(
      {
        status: "error",
        message: e.message || "Error Occurred",
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while creating the sign form session.",
        },
      },
      500
    );
  }
});

signFormSessionRoute.get("/", async (c: any) => {
  const {tenantId} = getUser(c);
  const { pageIndex, pageSize } = c.req.query();

  try {
    if (pageIndex && pageSize) {
      const signFormSessions = await retrieveSignFormSessions(
        {
          tenantId,
          pageIndex,
          pageSize
        }
      );
      return c.json({
        status: "success",
        message: "Sign form sessions retrieved successfully",
        data: signFormSessions,
      });
    }

    const signFormSessions = await retrieveSignFormSessions({tenantId});

    return c.json({
      status: "success",
      message: "Sign form sessions retrieved successfully",
      data: signFormSessions,
    });
  } catch (e: any) {
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while retrieving the sign form sessions.",
        },
      },
      500
    );
  }
});


signFormSessionRoute.put("/:id", async (c: any) => {
  const id = c.req.param("id");
  const body = await c.req.json();

  try {
    const signFormSession = await updateSignFormSession(id, body);

    return c.json({
      status: "success",
      message: "Sign form session updated successfully",
      data: signFormSession,
    });
  } catch (e: any) {
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details:
            "An error occurred while updating the sign form session.",
        },
      },
      500
    );
  }
});

signFormSessionRoute.delete("/:id", async (c: any) => {
  const { id } = c.req.param();

  try {
    const signFormSession = await deleteSignFormSession(id);

    return c.json({
      status: "success",
      message: "Sign form session deleted successfully",
      data: signFormSession,
    });
  } catch (e: any) {
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details:
            "An error occurred while deleting the sign form session.",
        },
      },
      500
    );
  }
});

// Send signature reminder email
signFormSessionRoute.post("/:id/reminder", async (c: any) => {
  const { id } = c.req.param();
  const { tenantId } = getUser(c);

  try {
    const result = await sendSignatureReminder(id, tenantId);

    return c.json({
      status: "success",
      message: "Reminder sent successfully",
      data: result,
    });
  } catch (e: any) {
    console.error("Error sending signature reminder:", e);
    
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while sending the reminder.",
        },
      },
      500
    );
  }
});


export default signFormSessionRoute;
