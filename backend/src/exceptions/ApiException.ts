
export class ApiException extends Error {
    constructor(
        public message: string,
        public statusCode: number,
        public errorType: string,
        public details?: string
    ) {
        super(message);
        this.name = "ApiException";
    }
}

export class NotFoundException extends ApiException {
    constructor(message: string, details?: string) {
        super(message, 404, "NotFound", details);
    }
}

export class BadRequestException extends ApiException {
    constructor(message: string, details?: string) {
        super(message, 400, "BadRequest", details);
    }
}
export class UnauthorizedException extends ApiException {
    constructor(message: string, details?: string) {
        super(message, 401, "Unauthorized", details);
    }
}

export class ForbiddenException extends ApiException {
    constructor(message: string, details?: string) {
        super(message, 403, "Forbidden", details);
    }
}

export class InternalServerErrorException extends ApiException {
    constructor(message: string, details?: string) {
        super(message, 500, "InternalServerError", details);
    }
}

export class ConflictException extends ApiException {
    constructor(message: string, details?: string) {
        super(message, 409, "Conflict", details);
    }
}