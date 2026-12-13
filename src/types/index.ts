import { type User as PrismaUser } from "@prisma/client";
import { z } from "zod";

export type User = PrismaUser;

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  picture: string;
};

export interface payload {
  name: string;
  email: string;
  picture?: string;
}

export const settingsSchema = z.object({
  picture: z.string().url(),
  name: z
    .string({
      required_error: "Please type your name.",
    })
    .min(3, {
      message: "Name must be at least 3 characters.",
    })
    .max(50, {
      message: "Name must be at most 50 characters.",
    }),
  email: z.string().email(),
  shortBio: z.string().optional(),
});

export type SettingsValues = z.infer<typeof settingsSchema>;

export type Session = {
  id: string;
  userId: string;
  expiresAt: Date;
  user: User;
};

export type SessionValidationResult = {
  session: Session | null;
  user: User | null;
};

export interface SendWelcomeEmailProps {
  toMail: string;
  userName: string;
}

export interface SendOTPProps extends SendWelcomeEmailProps {
  code: string;
}
