import prisma from "../../prisma/client.js";
import type { Invitation } from "@prisma/client";


export const retrieveInvitations = async (tenantId: string, pageIndex?: number, pageSize?: number) => {
    const invitations = await prisma.invitation.findMany({
        where: {
            tenantId: tenantId,
        },
        orderBy: {
            createdAt: "desc",
        },
    });

    // Update status in the database if expired
    for (const invitation of invitations) {
        if (
            invitation.expiration < new Date() &&
            invitation.status !== "expired" &&
            invitation.status !== "used"
        ) {
            await prisma.invitation.update({
                where: { id: invitation.id },
                data: { status: "expired" },
            });
            invitation.status = "expired";
        }
    }

    return invitations;
}

export const createInvitation = async (invitationData: any) => {
    const create = await prisma.invitation.create({
        data: {...invitationData, expiration: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)}, // Set expiration to 7 days from now
    });

    return create;
}

export const deleteInvitation = async (tenantId: string, id: string) => {
    const deleted = await prisma.invitation.delete({
        where: { id: id, tenantId: tenantId },
    });

    return deleted;
}