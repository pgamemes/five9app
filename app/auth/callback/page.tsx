import { AuthShell } from "@/components/auth-shell";
import { CallbackHandler } from "./callback-handler";

export const metadata = { title: "Signing In" };

export default function AuthCallbackPage() {
  return (
    <AuthShell title="Signing You In…">
      <CallbackHandler />
    </AuthShell>
  );
}
