import prisma from "../../prisma/client.js";

export const readNotification = async (tenantId: string, notificationId: string) => {
  try {
    const notification = await prisma.notification.update({
      where: {
        id: notificationId,
      },
      data: {
        read: true,
      },
    });

    return notification;
  } catch (error) {
    console.error("Error marking notification as read:", error);
    throw new Error("Failed to mark notification as read");
  }
}


export const getNotifications = async (tenantId: string) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: {
        tenantId,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return notifications;
  } catch (error) {
    console.error("Error retrieving notifications:", error);
    throw new Error("Failed to fetch notifications");
  }
};

export const createNotification = async (tenantId: string, data: any) => {
  try {
    const notification = await prisma.notification.create({
      data: { tenantId, ...data },
    });
    return notification;
  } catch (error) {
    console.error("Error creating notification:", error);
    throw new Error("Failed to create notification");
  }
};


export const deleteNotification = async (notificationId: string) => {

  try {
    const notification = await prisma.notification.delete({
      where: {
        id: notificationId,
      },
    });
    return notification;
  } catch (error) {
    console.error("Error deleting notification:", error);
    throw new Error("Failed to delete notification");
  }
}
