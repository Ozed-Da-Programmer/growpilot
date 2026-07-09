import { ForgotPasswordForm } from "@/components/shared/forgot-password-form";

export const metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Reset your password</h1>
      <ForgotPasswordForm />
    </>
  );
}
