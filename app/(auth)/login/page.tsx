import { login } from "@/app/actions";
import { AuthError } from "@/components/auth-error";
import { AuthForm } from "@/components/auth-form";
import { GoogleButton, OrDivider } from "@/components/google-button";
import { googleConfigured } from "@/lib/google";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <>
      <h1 className="type-h4 tracking-[-0.01em] text-ink">Sign in</h1>
      <p className="mb-6 mt-1 text-ink-3">Welcome back. Pick up where standup left off.</p>
      <AuthError code={error} />
      {googleConfigured() && (<><GoogleButton /><OrDivider /></>)}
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
