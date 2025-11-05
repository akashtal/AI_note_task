import { RegisterForm } from "@/components/auth/register-form";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Register - AI Note Taking App",
  description: "Create your account",
};

export default function RegisterPage() {
  return (
    <div className="container flex h-screen w-full flex-col items-center justify-center">
      <RegisterForm />
    </div>
  );
}

