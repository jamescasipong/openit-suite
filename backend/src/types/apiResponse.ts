// src/types/apiResponse.ts

export type ApiResponse<T = any> = {
    status: 'success' | 'error'; // Can be 'success' or 'error'
    message: string; // General message (e.g., "Request was successful", "Something went wrong")
    data?: T; // Optional, contains the data when the status is 'success'
    error?: ApiError; // Optional, contains the error details when the status is 'error'
    meta?: any; // Optional metadata (e.g., pagination info)
  };
  
  export type ApiError = {
    code: number; // HTTP or custom error code
    type: string; // Type of the error (e.g., "ValidationError", "NotFound")
    details?: string; // Optional detailed message (useful for debugging)
  };
  
  // Example: For pagination metadata
  export type PaginationMeta = {
    total: number;
    perPage: number;
    currentPage: number;
    totalPages: number;
  };


  // {
  //   "status": "error",
  //   "message": "Something went wrong",
  //   "error": {
  //     "code": 500,
  //     "type": "InternalServerError",
  //     "details": "Detailed explanation of the error (e.g., database connection failure)"
  //   }
  // }
  
  // {
  //   "status": "success",
  //   "message": "Request was successful",
  //   "data": {
  //     // The actual data returned by the API
  //     "user": {
  //       "id": 1,
  //       "name": "John Doe",
  //       "email": "john.doe@example.com"
  //     }
  //   },
  //   "meta": {
  //     "pagination": {
  //       "total": 100,
  //       "perPage": 10,
  //       "currentPage": 1,
  //       "totalPages": 10
  //     }
  //   }
  // }
  