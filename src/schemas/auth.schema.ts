import { z } from "zod";

export const signupSchema = z.object({
  name: z
    .string({ error: "Name is required" })
    .trim()
    .min(3, "Name must be at least 3 characters")
    .max(50, "Name is too long"),

  email: z
    .email("Enter a valid email")
    .trim()
    .toLowerCase()
    .max(100, "Email is too long"),

  password: z
    .string({ error: "Password is required" })
    .min(6, "Password must be at least 6 characters")
    .max(64, "Password must be at most 64 characters")
    .regex(
      /^(?=.*[A-Z])(?=.*[a-z])(?=.*[@!$%*?&])[A-Za-z\d@!$%*?&]+$/,
      "Password must contain uppercase, lowercase, and a special character (@!$%*?&)"
    ),

  role: z.enum(["teacher", "student"], {
    error: "Role must be either teacher or student",
  }),
});

export const loginSchema = z.object({
  email: z.email("Enter a valid email").trim().toLowerCase(),
  password: z
    .string({ error: "Password is required" })
    .min(1, "Password is required"),
});
