import { Hono } from "hono";
import {
  retrieveInvitations,
  createInvitation,
  deleteInvitation,
} from "../services/invitationServices.js";
import { getUser } from "../utils/userState.js";

const invitationRoute = new Hono();

// This route is used to create a new invitation
// It requires authentication and returns the created invitation details
invitationRoute.post("/", async (c: any) => {
  const body = await c.req.json();
  const { tenantId } = getUser(c) // Assuming you have a way to get the user from the request

  console.log("invitationRoute", { body, tenantId });

  try {
    const invitation = await createInvitation({ ...body, tenantId });

    return c.json({
      status: "success",
      message: "Invitation created successfully",
      data: invitation,
    });
  } catch (e: any) {
    console.error("invitationRoute error", e.message);
    console.error("invitationRoute error", e);

    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while creating the invitation.",
        },
      },
      500
    );
  }
});

export const invitationHandler = invitationRoute.get("/", async (c: any) => {
  const { pageIndex, pageSize } = c.req.query();
  const { tenantId } = getUser(c)

  try {
    if (pageIndex && pageSize) {
      const invitations = await retrieveInvitations(
        c.req.get("user").tenantId,
        Number(pageIndex),
        Number(pageSize)
      );
      return c.json({
        status: "success",
        message: "Invitations retrieved successfully",
        data: invitations,
      });
    }

    const invitations = await retrieveInvitations(tenantId);

    return c.json({
      status: "success",
      message: "Invitations retrieved successfully",
      data: invitations,
    });
  } catch (e: any) {
    console.error("invitationRoute error", e.message);
    console.error("invitationRoute error", e);

    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while retrieving the invitations.",
        },
      },
      500
    );
  }
});

export const deleteInvitationHandler = invitationRoute.delete("/:id", async (c: any) => {
  const { id } = c.req.param();
  const { tenantId } = getUser(c)
  try {
    const deletedInvitation = await deleteInvitation(tenantId, id);

    return c.json({
      status: "success",
      message: "Invitation deleted successfully",
      data: deletedInvitation,
    });
  } catch (e: any) {
    console.error("deleteInvitationHandler error", e.message);
    console.error("deleteInvitationHandler error", e);

    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while deleting the invitation.",
        },
      },
      500
    );
  }
});

export default invitationRoute;
