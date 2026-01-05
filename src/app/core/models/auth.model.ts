export interface User {
  userId: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
}

export interface TokenPayload {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
}

export interface LoginResponseData extends TokenPayload {
  user: User;
}

export interface GoogleLoginResponseData extends LoginResponseData {
  isNewUser: boolean;
}

export interface RegisterResponseData {
  userId: string;
  email: string;
  createdAt: string; // ISO 8601 format
}
