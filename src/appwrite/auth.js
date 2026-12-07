import api from "../services/api";

class AuthService {
  async createAccount({ email, password, name }) {
    try {
      // Register user in MongoDB
      await api.post("/auth/register", {
        name,
        email,
        password,
      });

      // Automatically log in after successful registration
      return await this.login({ email, password });
    } catch (error) {
      console.error("Signup error:", error.response?.data || error.message);
      throw error;
    }
  }

  async login({ email, password }) {
    try {
      const response = await api.post("/auth/login", {
        email,
        password,
      });

      if (response.data.token) {
        localStorage.setItem("token", response.data.token);
      }

      return response.data;
    } catch (error) {
      console.error("Login error:", error.response?.data || error.message);
      throw error;
    }
  }

  async getCurrentUser() {
    try {
      const response = await api.get("/auth/profile");
      return response.data.user || response.data;
    } catch (error) {
      console.error(
        "Get current user error:",
        error.response?.data || error.message,
      );
      return null;
    }
  }

  async logout() {
    localStorage.removeItem("token");
    sessionStorage.clear();
  }
}

const authService = new AuthService();

export default authService;
