import { Hono } from "hono";
import { getEmployeeStatuses } from "../../src/services/employeeStatusServices.js";
import { getUser } from "../../src/utils/userState.js";

const employeeStatusRoutes = new Hono();


employeeStatusRoutes.get("/", async (c) => {
    const {tenantId} = getUser(c);
    console.log("processing employee status request for tenantId:", tenantId);
    
    try {
        const employeeStatuses = await getEmployeeStatuses(tenantId);
        console.log("employee statuses:", employeeStatuses);
        return c.json(employeeStatuses, 200);
    }
    catch (error) {
        console.error("Error fetching employee statuses:", error);
        return c.json({ error: "Failed to fetch employee statuses" }, 500);
    }

})


export default employeeStatusRoutes;
