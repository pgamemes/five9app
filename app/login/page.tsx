import { Suspense } from "react";
import { AuthShell } from "@/components/auth-shell";
import { LoginForm } from "./login-form";

export const metadata = { title: "Portal" };

export default function LoginPage() {
  return (
    <AuthShell hideTitle title="Portal">
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
