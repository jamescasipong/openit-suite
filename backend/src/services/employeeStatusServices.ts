import prisma from "../../prisma/client.js"

export const getEmployeeStatuses = async (tenantId: string) => {
    return prisma.employeeStatus.findMany({
        where:{
            tenantId
        },
        orderBy: {
            status: "asc",
        },
    });
}