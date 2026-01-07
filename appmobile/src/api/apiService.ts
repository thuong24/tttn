import axios, { AxiosRequestConfig, AxiosResponse } from "axios";

export const API_URL = "http://192.168.1.188";
export const API_BASE_URL = "https://2badd02b8106.ngrok-free.app";

async function callApi<T>(
  endpoint: string,
  method: "GET" | "POST" | "PUT" | "DELETE" = "GET",
  body?: Record<string, unknown>
): Promise<AxiosResponse<T>> {
  try {
    const config: AxiosRequestConfig = {
      method,
      url: `${API_URL}:8080/api/${endpoint}`,
      data: body,
    };

    const response = await axios(config);
    return response;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error("API call failed:", error.response?.data || error.message || error);
    } else {
      console.error("Unexpected error:", error);
    }
    throw error;
  }
}

export async function GET_ALL<T>(endpoint: string): Promise<T> {
  try {
    const response = await callApi<T>(endpoint, "GET");
    return response.data;
  } catch (error) {
    throw new Error(`Failed to fetch data from ${endpoint}`);
  }
}

export async function GET_ID<T>(endpoint: string, id: string | number): Promise<T> {
  try {
    const response = await callApi<T>(`${endpoint}/${id}`, "GET");
    return response.data;
  } catch (error) {
    throw new Error(`Failed to fetch data from ${endpoint} with ID ${id}`);
  }
}

export async function PUT_ID<T>(
  endpoint: string,
  id: string | number,
  data: Record<string, unknown>
): Promise<T> {
  try {
    const response = await callApi<T>(`${endpoint}/${id}`, "PUT", data);
    return response.data;
  } catch (error) {
    throw new Error(`Failed to update data at ${endpoint} with ID ${id}`);
  }
}

export async function POST_ADD<T>(
  endpoint: string,
  data: Record<string, unknown>
): Promise<T> {
  try {
    const response = await callApi<T>(endpoint, "POST", data);
    return response.data;
  } catch (error) {
    throw new Error(`Failed to add new data to ${endpoint}`);
  }
}

export async function DELETE_ID<T>(endpoint: string, id: string | number): Promise<T> {
  try {
    const response = await callApi<T>(`${endpoint}/${id}`, "DELETE");
    return response.data;
  } catch (error) {
    throw new Error(`Failed to delete data from ${endpoint} with ID ${id}`);
  }
}

export interface OrderQRResponse {
  qrCodeUrl: string;
  orderCode: string;
}

export interface OrderItemDTO {
  id: number | null;
  productId: number;
  quantity: number;
  price: number;
}

export interface OrderDTO {
  id: number | null;
  userId: number | null;
  orderItems: OrderItemDTO[];
  totalPrice: number;
  orderCode: string;
  createdDate: string | null;
}

export interface VerifyPaymentResponse {
  status: 'PENDING' | 'SUCCESS' | 'ERROR';
  message: string;
  taskId?: string;
  data?: OrderDTO;
}