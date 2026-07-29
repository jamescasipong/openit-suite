// src/errors/ApiErrors.ts

export class ApiError extends Error {
  constructor(message: string, code?: string) {
    super(message);
    this.name = "ApiError";
  }
}

export class NotFoundError extends ApiError {
  constructor(message: string, code?: string) {
    super(message, code);
    this.name = "NotFoundError";
  }
}

export class UnauthorizedError extends ApiError {
  constructor(message: string, code?: string) {
    super(message, code);
    this.name = "UnauthorizedError";
  }
}

export class ValidationError extends ApiError {
  constructor(message: string, code?: string) {
    super(message, code);
    this.name = "ValidationError";
  }
}

export class InternalServerError extends ApiError {
  constructor(message: string, code?: string) {
    super(message, code);
    this.name = "InternalServerError";
  }
}

export class ForbiddenError extends ApiError {
  constructor(message: string, code?: string) {
    super(message, code);
    this.name = "ApiError";
  }
}
