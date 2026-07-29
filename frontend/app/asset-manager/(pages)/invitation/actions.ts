import { createEntity, deleteEntity, getEntity } from "@/lib/api"

export const createInvitationCode = async (data: any) => {
    try {
        const response = await createEntity("/invitation", data);

        return {
            error: false,
            message: "Invitation code created successfully",
            data: response.data,
        }
    }
    catch (error){
        return {
            error: true,
            message: "Failed to create invitation code",
        }
    }
}


export const getInvitations = async () => {
    try {
        const invitations = await getEntity("/invitation");

        console.log("Invitations retrieved successfully:", invitations.data);

        return invitations.data; // Adjust based on your API response structure
    }
    catch (error) {
        console.error("Error in getInvitations:", error);
        throw new Error("Failed to retrieve invitations");
    }
}

export const deleteInvitation = async (id: string) => {
    try {
        const response = await deleteEntity(`/invitation`, id);

        return {
            error: false,
            message: "Invitation deleted successfully",
            data: response.data,
        }
    }
    catch (error) {
        return {
            error: true,
            message: "Failed to delete invitation",
        }
    }
}