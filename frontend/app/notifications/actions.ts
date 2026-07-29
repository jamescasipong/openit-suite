import { ForbiddenError, UnauthorizedError } from "@/errors";
import { deleteEntity, getEntity, updateEntity } from "@/lib/api";

export const fetchNotifications = async () => {
  try {
    const res = await getEntity("/notifications");

    return res.data;
  } catch (error: any) {

    if (error instanceof UnauthorizedError) {
      throw new UnauthorizedError("You are not authorized to view notifications.");
    }
    if (error instanceof ForbiddenError) {
      throw new ForbiddenError("You do not have permission to view notifications.");
    }
    
    throw new Error(
      error.response?.data?.message || "Failed to fetch notifications"
    );
  }
};

export const markNotificationAsRead = async (notificationId: string) => {
  try {
    const res = await updateEntity(`/notifications`, notificationId, {}, "read");

    return res.data;
  } catch (error: any) {
    console.error(
      "Error marking notification as read:",
      error.response?.data || error.message
    );

    throw new Error("Failed to mark as read");
  }
}

export const deleteNotification = async (notificationId: string) => {
  try {
    const res = await deleteEntity(`/notifications`, notificationId, {});

    console.log("deleteResponse", res)
    return res.data;
  } catch (error: any) {
    console.error(
      "Error deleting notification:",
      error.response?.data || error.message
    );

    throw new Error("Failed to mark as read");
  }
}