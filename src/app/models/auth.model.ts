
export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

// JWT is no longer returned in the response body.
// It is stored in the HttpOnly cookie by the backend.
export interface LoginResponse {
  message: string;
  name: string;
  email: string;
}

export interface ProfileResponse {
  message: string;
  email: string;
}
