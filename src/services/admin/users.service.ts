import { UserListResponse } from "@/types/responses";
import api from "../api";
import { UserProfile } from "@/types";

export async function getUsersList(page = 1, limit = 20): Promise<UserListResponse | null> {
  try {
    const response = await api.get<UserListResponse>(`/v1/interaction/admin/users/?page=${page}&limit=${limit}`);
    return response.data;
  } catch (err) {
    console.error("Помилка при отриманні списку користувачів:", err);
    return null;
  }
}

export async function getUserById(id: string): Promise<UserProfile | null> {
  try {
    const response = await api.get<UserProfile>(`/v1/interaction/admin/users/${id}`);
    return response.data;
  } catch (err) {
    console.error("Помилка при отриманні користувача:", err);
    return null;
  }
}

export async function createUser(data: any): Promise<boolean> {
  try {
    const response = await api.post<boolean>(`/v1/interaction/admin/users`, data);
    return response.data;
  } catch (err) {
    console.error("Помилка при створенні користувача:", err);
    return false;
  }
}

export async function updateUser(id: string, data: any): Promise<boolean> {
  try {
    const response = await api.put<boolean>(`/v1/interaction/admin/users/${id}`, data);
    return response.data;
  } catch (err) {
    console.error("Помилка при оновленні користувача:", err);
    return false;
  }
}

export async function deleteUser(id: string): Promise<boolean> {
  try {
    const response = await api.delete<boolean>(`/v1/interaction/admin/users/${id}`);
    return response.data;
  } catch (err) {
    console.error("Помилка при видаленні користувача:", err);
    return false;
  }
}
