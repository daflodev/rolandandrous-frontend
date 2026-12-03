export interface AdminUser {
  id: string
  email: string
  name: string
}

export interface LoginResponse {
  message: string
  user: {
    id: string
    email: string
    full_name: string
  }
}

export interface LoginInput {
  email: string
  password: string
  force?: boolean
}
