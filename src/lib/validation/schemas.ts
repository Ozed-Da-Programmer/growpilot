import { z } from "zod";

export const registerSchema = z
  .object({
    fullName: z.string().min(2, "Enter your full name").max(100),
    email: z.string().email("Enter a valid email address"),
    password: z
      .string()
      .min(10, "Password must be at least 10 characters")
      .regex(/[A-Z]/, "Include at least one uppercase letter")
      .regex(/[0-9]/, "Include at least one number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().email("Enter a valid email address"),
});
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const uploadFileSchema = z.object({
  name: z.string().refine((n) => n.toLowerCase().endsWith(".csv"), {
    message: "Only .csv files are supported",
  }),
  type: z.string().refine((t) => ["text/csv", "application/vnd.ms-excel", ""].includes(t), {
    message: "Invalid file type",
  }),
  size: z.number().positive(),
});

export const createInvoiceSchema = z.object({
  planId: z.literal("pro"),
});

export const webhookPayloadSchema = z.object({
  payment_id: z.union([z.string(), z.number()]),
  payment_status: z.string(),
  order_id: z.string(), // maps to our invoice id
  price_amount: z.number().optional(),
  pay_currency: z.string().optional(),
});
