export interface UserPayLoad {
  id: string;
  email: string;
  username: string;
  tenantId: string;
  role: string;
  userSessionId: string;
  tenant: string;
}

export interface JWTPayload extends UserPayLoad {
  iat: number;
  exp: number;
}
