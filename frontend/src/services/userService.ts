import { apiRequest } from "../api/apiClient";
import { type ChangePasswordRequest, type UserInfo } from "../types/user";

export function getMyInfo(token: string): Promise<UserInfo>{
    return apiRequest<UserInfo>("/api/users/me", token);
}

export function changePassword(
    token: string,
    data: ChangePasswordRequest) 
    : Promise<void>{
    return apiRequest<void>("/api/users/me/password", token, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });
}