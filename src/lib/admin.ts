import { getCurrentSession } from "./sessions.js";
import { jsonResponse } from "./security.js";

export async function requireAdmin(request: Request): Promise<{ response: Response } | { userId: string }> {
  const { user } = await getCurrentSession(request);
  if (!user) {
    return { response: jsonResponse({ message: "Sign in to continue." }, 401) };
  }
  if (user.role !== "admin") {
    return { response: jsonResponse({ message: "You do not have permission to manage reviews." }, 403) };
  }
  return { userId: user.id };
}
