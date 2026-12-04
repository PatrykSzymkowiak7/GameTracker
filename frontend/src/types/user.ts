export interface UserInfo {
    id: number;
    userName: string;
    email: string;
}

export interface ChangePasswordRequest{
    currentPassword: string;
    newPassword: string;
}