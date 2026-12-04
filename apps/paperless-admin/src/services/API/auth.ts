import { api } from "../api"
import type { APIResponse } from "@workspace/types/api"
import type { UserResponse } from "@workspace/types/user.type"

class AuthService {
  async me(): Promise<APIResponse<UserResponse>> {
    const res = await api.get<APIResponse<UserResponse>>("/me")
    return res.data
  }

  async logout(): Promise<void> {
    await api.post("/logout")
  }
}

export default new AuthService()
