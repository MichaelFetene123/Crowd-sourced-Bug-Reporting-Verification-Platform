import { BugIcon } from "lucide-react";
import { RegisterForm } from "@/components/features/auth/register-form";

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-muted/30 px-4 py-12">
      <div className="mb-6 flex items-center gap-2 font-semibold">
        <BugIcon className="size-6 text-primary" />
        <span className="text-xl tracking-tight">BugVerify</span>
      </div>
      <RegisterForm />
    </main>
  );
}
