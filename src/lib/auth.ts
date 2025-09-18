import axios from 'axios';
import Cookies from 'js-cookie';
import { AuthResponse, LoginCredentials } from '@/types/salary';

const API_BASE_URL = 'https://api.urbakery.com';
const TOKEN_COOKIE_NAME = 'auth_token';
const USER_INFO_COOKIE_NAME = 'user_info';

export class AuthService {
  static async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const formData = new URLSearchParams();
      formData.append('grant_type', 'password');
      formData.append('username', credentials.username);
      formData.append('password', credentials.password);
      formData.append('scope', '');
      formData.append('client_id', 'string');
      formData.append('client_secret', '********');

      const response = await axios.post(`${API_BASE_URL}/login`, formData, {
        headers: {
          'accept': 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      const authData: AuthResponse = response.data;
      
      // Store token and user info in cookies
      Cookies.set(TOKEN_COOKIE_NAME, authData.access_token, { 
        expires: 7, // 7 days
        secure: true,
        sameSite: 'strict'
      });
      
      Cookies.set(USER_INFO_COOKIE_NAME, JSON.stringify({
        nickname: authData.nickname,
        store_id: authData.store_id,
        role: authData.role,
      }), { 
        expires: 7,
        secure: true,
        sameSite: 'strict'
      });

      return authData;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(error.response?.data?.detail || 'Login failed');
      }
      throw new Error('Network error during login');
    }
  }

  static logout(): void {
    Cookies.remove(TOKEN_COOKIE_NAME);
    Cookies.remove(USER_INFO_COOKIE_NAME);
  }

  static getToken(): string | undefined {
    return Cookies.get(TOKEN_COOKIE_NAME);
  }

  static getUserInfo(): { nickname: string; store_id: number; role: string } | null {
    const userInfo = Cookies.get(USER_INFO_COOKIE_NAME);
    if (!userInfo) return null;
    
    try {
      return JSON.parse(userInfo);
    } catch {
      return null;
    }
  }

  static isAuthenticated(): boolean {
    return !!this.getToken();
  }

  static getAuthHeaders(): Record<string, string> {
    const token = this.getToken();
    if (!token) return {};
    
    return {
      'Authorization': `Bearer ${token}`,
    };
  }
}
