import { PrismaClientKnownRequestError } from "@prisma/client/runtime/library";
import { ArcticFetchError, OAuth2RequestError } from "arctic";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { sendWelcomeEmail } from "~/lib/server/mail";
import { setSessionTokenCookie } from "~/lib/server/auth/cookies";
import { google } from "~/lib/server/auth/google";
import { createSession, generateSessionToken } from "~/lib/server/auth/session";
import { prisma } from "~/lib/server/db";

export const GET = async (request: Request) => {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookieStore = await cookies();
  const storedState = cookieStore.get("google_oauth_state")?.value ?? null;
  const codeVerifier = cookieStore.get("google_code_verifier")?.value ?? null;

  if (
    !code ||
    !state ||
    !storedState ||
    state !== storedState ||
    !codeVerifier
  ) {
    return new Response(null, {
      status: 400,
    });
  }

  try {
    const tokens = await google.validateAuthorizationCode(code, codeVerifier);
    const response = await fetch(
      "https://openidconnect.googleapis.com/v1/userinfo",
      {
        headers: {
          Authorization: `Bearer ${tokens.accessToken()}`,
        },
      }
    );
    const googleUser: GoogleUser = await response.json();

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          {
            googleId: googleUser.sub,
          },
          {
            email: googleUser.email,
          },
        ],
      },
    });

    if (existingUser) {
      const sessionTokenCookie = generateSessionToken();
      const session = await createSession(sessionTokenCookie, existingUser.id);
      await setSessionTokenCookie(sessionTokenCookie, session.expiresAt);
      revalidatePath("/dashboard", "layout");
      return new Response(null, {
        status: 302,
        headers: {
          Location: "/dashboard",
        },
      });
    }

    const newUser = await prisma.user.create({
      data: {
        googleId: googleUser.sub,
        name: googleUser.name,
        email: googleUser.email,
        picture: googleUser.picture,
        emailVerified: googleUser.email_verified,
      },
    });

    if (googleUser.email) {
      sendWelcomeEmail({ toMail: newUser.email!, userName: newUser.name! });
    }
    const sessionTokenCookie = generateSessionToken();
    const session = await createSession(sessionTokenCookie, newUser.id);
    await setSessionTokenCookie(sessionTokenCookie, session.expiresAt);
    revalidatePath("/dashboard", "layout");
    return new Response(null, {
      status: 302,
      headers: {
        Location: "/dashboard",
      },
    });
  } catch (e) {
    console.log(JSON.stringify(e));

    if (e instanceof OAuth2RequestError) {
      return new Response(e.description, {
        status: 400,
      });
    }

    if (e instanceof ArcticFetchError) {
      return new Response(e.message, {
        status: 400,
      });
    }

    if (e instanceof PrismaClientKnownRequestError) {
      return new Response(e.message, {
        status: 400,
      });
    }

    return new Response("Internal Server Error", {
      status: 500,
    });
  }
};

interface GoogleUser {
  sub: string;
  name: string;
  email: string;
  picture: string;
  email_verified: boolean;
}
