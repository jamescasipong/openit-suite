import { UnauthorizedException } from "../exceptions/ApiException.js";
import type { JWTPayload } from "../types/jwt.js";

export const getUser = (c:any): JWTPayload => {
    const userState = c.get("user");
    
    if (!userState) {
        throw new UnauthorizedException("Unauthorized. Please login.");
    }
    return userState;
}

export const getUserId = (c:any): string => {
    const userState = c.state.user;
    return userState.id;
}