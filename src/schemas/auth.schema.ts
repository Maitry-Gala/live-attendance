import { z } from "zod";

export const signupSchema = z.object({
    name:z.string().min(3,"Name must be at least 3 character").max(10,"Name is too long"),
    email:z.string().min(5, "Email is too short").max(25,"Email is too long").email("Enter a valid email"),
    password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(10, "Password must be at most 10 characters")
    .regex(
      /^(?=.*[A-Z])(?=.*[a-z])(?=.*[@!$%*?&])[A-Za-z\d@!$%*?&]+$/,
      "Password must contain uppercase, lowercase and a special character (@!$%*?&)"
    ),
    role: z.enum(["teacher","student"])
});

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});