export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    message?: string;
    statusCode?: number;
}

export interface ApiErrorResponse<T = any> {
    success: false;
    error: string;
    message?: string;
    statusCode?: number;
    details?: T;
}

export interface Result {
    error: boolean;
    message?: string;
    data?: any;
}