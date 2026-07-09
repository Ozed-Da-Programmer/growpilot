import { RegisterForm } from "@/components/shared/register-form";

export const metadata = { title: "Create your account" };

export default function RegisterPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Create your account</h1>
      <RegisterForm />
    </>
  );
}
