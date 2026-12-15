import { login } from "@/app/actions";
import { AuthForm } from "@/components/auth-form";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <>
      <h1 className="text-[24px] font-bold tracking-[-0.01em] text-ink">Sign in</h1>
      <p className="mb-6 mt-1 text-ink-3">Welcome back. Pick up where standup left off.</p>
      <AuthForm
        action={login}
        submit="Sign in"
        fields={[
          { name: "email", label: "Work email", type: "email", autoComplete: "email", placeholder: "you@compup.io" },
          { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
        ]}
        footer={{ text: "New here?", href: "/register", link: "Create an account" }}
      />
    </>
  );
}
