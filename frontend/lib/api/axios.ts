import axios from "axios";
import dotenv from "dotenv";
import {
  ForbiddenError,
  InternalServerError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from "@/errors/ApiErrors";

dotenv.config();

const env = process.env.NODE_ENV || "development";
const API_URL =
  env === "development"
    ? "http://localhost:3001/api/v1"
    : (process.env.NEXT_PUBLIC_API_URL2 as string);
const apiInstance = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// apiInstance.interceptors.request.use(
//   (config) => {
//     // Add headers or authentication tokens if needed
//     if (config.headers) {
//       // config.headers["Cookie"] = getCookie();
//     }
//     return config;
//   },
//   (error) => {
//     return Promise.reject(error);
//   }
// );

apiInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      // Handling specific HTTP errors (404, 401, etc.)
      switch (error.response.status) {
        case 404: {
          console.log("404 error", error.response.data);
          const apiError = error.response.data;

          return Promise.reject(
            new NotFoundError(apiError.message || "Resource not found")
          );
        }
        case 401: {
          console.log("401 error", error.response.data);
          const apiError = error.response.data;
          return Promise.reject(
            new UnauthorizedError(apiError.message || "Unauthorized access")
          );
        }
        case 403: {
          console.log("403 error", error.response.data);
          const apiError = error.response.data;
          return Promise.reject(
            new ForbiddenError(apiError.message || "Forbidden access")
          );
        }
        case 400: {
          console.log("400 error", error.response.data);
          const apiError = error.response.data;
          return Promise.reject(
            new ValidationError(apiError.message || "Validation error")
          );
        }
        case 500: {
          console.log("500 error", error);
          const apiError = error.response.data;

          return Promise.reject(
            new InternalServerError(apiError.message || "Error Occurred")
          );
        }
        default: {
          const apiError = error.response.data;
          return Promise.reject(new Error(apiError.message || "An error occurred"));
        }
      }
    } else if (error.request) {
      // The request was made but no response was received
      return Promise.reject(new Error("No response from server"));
    }
    return Promise.reject(error);
  }
);

export default apiInstance;
