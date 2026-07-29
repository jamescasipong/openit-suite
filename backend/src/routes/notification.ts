import {Hono} from "hono";
import {getUser} from "../utils/userState.js";
import {deleteNotification, getNotifications, readNotification} from "../services/notificationServices.js";

const notificationRoute = new Hono();

// This route is used to fetch all notifications
// It requires authentication and returns the notifications
// @ts-ignore
notificationRoute.get("/", async (c) => {
  const {tenantId} = getUser(c);

  try {
    const notifications = await getNotifications(tenantId);
    return c.json({
      status: "success",
      message: "Notifications retrieved successfully",
      data: notifications,
    });
  } catch (e: any) {
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while retrieving notifications.",
        },
      },
      500
    );
  }
});

notificationRoute.put("/:id/read", async (c) => {
  const {id} = c.req.param();
  const {tenantId} = getUser(c);

  try {
    const notification = await readNotification(tenantId, id);
    return c.json({
      status: "success",
      message: "Notification marked as read successfully",
      data: notification,
    });
  } catch (e: any) {
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while marking notification as read.",
        },
      },
      500
    );
  }
});

notificationRoute.delete("/:id", async (c) => {
  const {id} = c.req.param();

  try {
    const notification = await deleteNotification(id);
    return c.json({
      status: "success",
      message: "Notification deleted successfully",
      data: notification,
    });
  } catch (e: any) {
    return c.json(
      {
        status: "error",
        message: e.message,
        error: {
          code: 500,
          type: "InternalServerError",
          details: "An error occurred while deleting notification.",
        },
      },
      500
    );
  }
});

export default notificationRoute;