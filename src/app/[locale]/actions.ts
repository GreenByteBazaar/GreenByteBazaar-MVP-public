"use server";

import { revalidatePath } from "next/cache";
import { authActionClient } from "~/lib/client/safe-action";
import { deleteSessionTokenCookie } from "~/lib/server/auth/cookies";
import { invalidateSession } from "~/lib/server/auth/session";

export const logout = authActionClient.action(
  async ({ ctx: { sessionId } }) => {
    try {
      await invalidateSession(sessionId);
      await deleteSessionTokenCookie();
      revalidatePath("/");
      return { success: true };
    } catch (error) {
      console.error("Logout error:", error);
      throw new Error("Failed to logout");
    }
  }
);
