"use server"

import { ApiErrorResponse, ApiResponse } from "@/types/api";
import { AxiosRequestConfig } from "axios";
import apiInstance from "./axios";
import { cookies } from "next/headers";

// POST request
export const apiPost = async <T>(
  url: string,
  data: T,
  config?: AxiosRequestConfig
): Promise<T> => {
  const response = await apiInstance.post(url, data, {
    ...config,
    headers: {
      ...config?.headers,
      Cookie: (await cookies()).toString(),
    },
  });
  return response.data;
};

// GET request
export const apiGet = async <T>(
  url: string,
  config?: AxiosRequestConfig
): Promise<ApiResponse<T> & ApiErrorResponse> => {
  
  const response = await apiInstance.get(url, {
    ...config,
    headers: {
      ...config?.headers,
      Cookie: (await cookies()).toString(),
    },
  });

  return response.data;
};

// GET request by ID
export const apiGetById = async <T>(
  url: string,
  id: string,
  config?: AxiosRequestConfig
): Promise<T> => {
  const response = await apiInstance.get(`${url}/${id}`, {
    ...config,
    headers: {
      ...config?.headers,
      Cookie: (await cookies()).toString(),
    },
  });
  return response.data;
};

// PUT request
export const apiPut = async <T>(
  url: string,
  id: string,
  data?: T,
  extensionUrl?: string,
  config?: AxiosRequestConfig
): Promise<T> => {
  const response = await apiInstance.put(extensionUrl ? `${url}/${id}/${extensionUrl}` : `${url}/${id}`, data, {
    ...config,
    headers: {
      ...config?.headers,
      Cookie: (await cookies()).toString(),
    },
  });
  return response.data;
};

// DELETE request
export const apiDelete = async (
  url: string,
  id?: string,
  config?: AxiosRequestConfig
) => {
  const response = await apiInstance.delete(id ? `${url}/${id}` : url, {
    ...config,
    headers: {
      ...config?.headers,
      Cookie: (await cookies()).toString(),
    },
  });
  return response.data;
};

// Legacy aliases for backward compatibility (will be removed)
export const createEntity = apiPost;
export const getEntity = apiGet;
export const getEntityById = apiGetById;
export const updateEntity = apiPut;
export const deleteEntity = apiDelete;

// POST request (legacy)
export const postData = async <T>(
  url: string,
  data: T,
  config?: AxiosRequestConfig
) => {
  const response = await apiInstance.post(url, data, {
    ...config,
    headers: {
      ...config?.headers,
      Cookie: (await cookies()).toString(),
    },
  });
  return response.data as ApiResponse<T>;
};
