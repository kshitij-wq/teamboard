import { register } from "@/app/actions";
import { AuthForm } from "@/components/auth-form";

export const metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <>
      <h1 className="text-[24px] font-bold tracking-[-0.01em] text-ink">Create your account</h1>
      <p className="mb-6 mt-1 text-ink-3">The first person to sign up becomes the admin.</p>
      <AuthForm
        action={register}
        submit="Create account"
        fields={[
          { name: "name", label: "Full name", autoComplete: "name" },
          { name: "email", label: "Work email", type: "email", autoComplete: "email", placeholder: "you@compup.io" },
          { name: "title", label: "Role", placeholder: "Frontend engineer", optional: true },
          { name: "password", label: "Password", type: "password", autoComplete: "new-password", placeholder: "8+ characters" },
        ]}
        footer={{ text: "Already have an account?", href: "/login", link: "Sign in" }}
      />
    </>
  );
}
