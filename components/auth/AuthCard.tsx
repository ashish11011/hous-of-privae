import Link from "next/link";
import { KeyRound, Lock, Mail, UserRound } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import styles from "./auth.module.css";

export type AuthMode = "login" | "signup" | "forgot-password";

export function AuthCard({ title, children, subtitle = "Welcome to the Privae Family" }: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <main className={styles.page}>
      <section className={styles.card} aria-labelledby="auth-heading">
        <header className={styles.heading}>
          <h1 id="auth-heading">{title}</h1>
          <p>{subtitle}</p>
        </header>
        {children}
        <p className={styles.legal}>
          By continuing, you agree to our <Link href="/terms">Terms</Link> &amp; <Link href="/privacy">Privacy</Link>
        </p>
      </section>
    </main>
  );
}

const fields = {
  name: { label: "Full name", icon: UserRound, autoComplete: "name" },
  email: { label: "Email", icon: Mail, autoComplete: "email", type: "email" },
  password: { label: "Password", icon: Lock, autoComplete: "current-password", type: "password" },
  code: { label: "Verification code", icon: KeyRound, autoComplete: "one-time-code" },
} as const;

export function AuthField({ field, label, ...props }: ComponentProps<"input"> & {
  field: keyof typeof fields;
  label?: string;
}) {
  const { icon: Icon, label: defaultLabel, ...defaults } = fields[field];
  const accessibleLabel = label ?? defaultLabel;
  return (
    <label className={styles.field}>
      <Icon size={20} aria-hidden="true" />
      <span className="sr-only">{accessibleLabel}</span>
      <input name={field} placeholder={accessibleLabel} required {...defaults} {...props} />
    </label>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.1v5.1h6.6c3.8-3.5 6.1-8.7 6.1-14.9Z" />
      <path fill="#34A853" d="M24 44c5.4 0 10-1.8 13.5-4.6l-6.6-5.1a12.1 12.1 0 0 1-18-6.4H6.1v5.3A20 20 0 0 0 24 44Z" />
      <path fill="#FBBC05" d="M12.9 27.9a12 12 0 0 1 0-7.8v-5.3H6.1a20 20 0 0 0 0 18.4l6.8-5.3Z" />
      <path fill="#EA4335" d="M24 11.9c3 0 5.6 1 7.7 3l5.8-5.8A19.2 19.2 0 0 0 24 4 20 20 0 0 0 6.1 14.8l6.8 5.3A11.8 11.8 0 0 1 24 11.9Z" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.1 12.6c0-2.4 2-3.6 2.1-3.7-1.2-1.8-3.1-2-3.8-2-1.6-.2-3.2 1-4 1-.8 0-2.1-1-3.4-.9-1.8 0-3.5 1-4.4 2.6-1.9 3.3-.5 8.1 1.3 10.7.9 1.3 1.9 2.7 3.3 2.6 1.3-.1 1.8-.9 3.5-.9 1.6 0 2 .9 3.5.9 1.4 0 2.3-1.3 3.2-2.6 1-1.5 1.4-2.9 1.5-3-.1 0-2.8-1-2.8-4.7ZM14.4 5.2c.7-.9 1.2-2.1 1.1-3.3-1 .1-2.2.7-3 1.5-.6.8-1.3 2-1.1 3.2 1.1.1 2.3-.6 3-1.4Z" />
    </svg>
  );
}

export function AuthSocialButtons({ disabled, onChoose }: {
  disabled: boolean;
  onChoose: (provider: "oauth_google" | "oauth_apple") => void;
}) {
  return (
    <>
      <div className={styles.social}>
        <button className={styles.button} type="button" disabled={disabled} onClick={() => onChoose("oauth_google")}>
          <GoogleIcon /> Continue with Google
        </button>
        <button className={`${styles.button} ${styles.apple}`} type="button" disabled={disabled} onClick={() => onChoose("oauth_apple")}>
          <AppleIcon /> Continue with Apple
        </button>
      </div>
      <div className={styles.divider}>or</div>
    </>
  );
}
