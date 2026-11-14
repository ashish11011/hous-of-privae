"use client";

import { HandleSSOCallback, useAuth, useSignIn, useSignUp } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { accountAuthLink } from "@/lib/auth/return-url";
import { useAccountSession } from "@/lib/auth/authProvider";
import { AuthCard, AuthField, AuthSocialButtons, type AuthMode } from "./AuthCard";
import styles from "./auth.module.css";

type Stage = "form" | "email-verification" | "reset-code" | "new-password" | "second-factor";
type Factor = "email_code" | "phone_code" | "totp" | "backup_code";

const titles: Record<AuthMode, string> = {
  login: "Sign In",
  signup: "Create Account",
  "forgot-password": "Reset Password",
};

const factorLabels: Record<Factor, string> = {
  email_code: "Email a Code",
  phone_code: "Text a Code",
  totp: "Use Authenticator App",
  backup_code: "Use Backup Code",
};

const factorHints: Record<Factor, string> = {
  email_code: "Enter the code sent to your email address.",
  phone_code: "Enter the code sent to your phone.",
  totp: "Enter the code from your authenticator app.",
  backup_code: "Enter one of your unused backup codes.",
};

function check(result: { error: { message: string; longMessage?: string } | null }) {
  if (result.error) throw new Error(result.error.longMessage || result.error.message);
}

function fullName(value: FormDataEntryValue | null) {
  const [firstName, ...rest] = String(value ?? "").trim().split(/\s+/);
  return { firstName, lastName: rest.join(" ") || undefined };
}

export function ClerkAuthCallback({ returnUrl }: { returnUrl: string }) {
  const router = useRouter();
  return (
    <AuthCard title="Signing You In">
      <HandleSSOCallback
        navigateToApp={({ session, decorateUrl }) => {
          window.location.assign(decorateUrl(session?.currentTask
            ? accountAuthLink("/auth/login", returnUrl)
            : returnUrl));
        }}
        navigateToSignIn={() => router.replace(accountAuthLink("/auth/login", returnUrl, true))}
        navigateToSignUp={() => router.replace(accountAuthLink("/auth/signup", returnUrl, true))}
      />
      <p className={styles.notice} role="status">Completing secure sign-in…</p>
    </AuthCard>
  );
}

export function ClerkAuthForm({ mode, returnUrl, continuation }: {
  mode: AuthMode;
  returnUrl: string;
  continuation: boolean;
}) {
  const { isLoaded, isSignedIn } = useAuth({ treatPendingAsSignedOut: false });
  const account = useAccountSession();
  const { signIn } = useSignIn();
  const { signUp } = useSignUp();
  const [stage, setStage] = useState<Stage>("form");
  const [factor, setFactor] = useState<Factor | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const login = accountAuthLink("/auth/login", returnUrl);
  const signup = accountAuthLink("/auth/signup", returnUrl);
  const reset = accountAuthLink("/auth/forgot-password", returnUrl);
  const signUpContinuation = mode === "signup" && continuation && signUp.status === "missing_requirements";
  const signInContinuation = mode === "login" && continuation &&
    (signIn.status === "needs_client_trust" || signIn.status === "needs_second_factor");
  const step = signInContinuation ? "second-factor" : stage;
  const missingFields = signUpContinuation ? signUp.missingFields : [];
  const factors = (["email_code", "phone_code", "totp", "backup_code"] as const).filter(
    (strategy) => signIn.supportedSecondFactors?.some((option) => option.strategy === strategy),
  );

  async function run(action: () => Promise<void>) {
    if (busy || !isLoaded) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await action();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function finish(attempt: typeof signIn | typeof signUp) {
    check(await attempt.finalize({
      navigate: ({ session, decorateUrl }) => {
        if (session?.currentTask) {
          setError("Your Clerk account requires an additional action. Contact support to continue.");
          return;
        }
        window.location.assign(decorateUrl(returnUrl));
      },
    }));
  }

  async function advanceSignIn() {
    if (signIn.status === "complete") {
      await finish(signIn);
    } else if (signIn.status === "needs_client_trust" || signIn.status === "needs_second_factor") {
      setStage("second-factor");
    } else {
      throw new Error("This sign-in could not be completed. Start again from the sign-in page.");
    }
  }

  async function advanceSignUp() {
    if (signUp.status === "complete") {
      await finish(signUp);
    } else if (signUp.unverifiedFields.includes("email_address") && signUp.missingFields.length === 0) {
      check(await signUp.verifications.sendEmailCode());
      setStage("email-verification");
    } else {
      throw new Error("This account needs additional information. Contact support to continue.");
    }
  }

  async function sendSecondFactor(strategy: Factor) {
    if (strategy === "email_code") check(await signIn.mfa.sendEmailCode());
    if (strategy === "phone_code") check(await signIn.mfa.sendPhoneCode());
    setFactor(strategy);
  }

  const resend = step === "email-verification" ? () => signUp.verifications.sendEmailCode() :
    step === "reset-code" ? () => signIn.resetPasswordEmailCode.sendCode() :
    step === "second-factor" && factor === "email_code" ? () => signIn.mfa.sendEmailCode() :
    step === "second-factor" && factor === "phone_code" ? () => signIn.mfa.sendPhoneCode() : null;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    const code = String(data.get("code") ?? "").trim();

    void run(async () => {
      switch (step) {
        case "email-verification":
          check(await signUp.verifications.verifyEmailCode({ code }));
          if (signUp.status !== "complete") throw new Error("Your email was verified but your account still needs more information.");
          await finish(signUp);
          break;
        case "second-factor":
          if (factor === "email_code") check(await signIn.mfa.verifyEmailCode({ code }));
          if (factor === "phone_code") check(await signIn.mfa.verifyPhoneCode({ code }));
          if (factor === "totp") check(await signIn.mfa.verifyTOTP({ code }));
          if (factor === "backup_code") check(await signIn.mfa.verifyBackupCode({ code }));
          await advanceSignIn();
          break;
        case "reset-code":
          check(await signIn.resetPasswordEmailCode.verifyCode({ code }));
          setStage("new-password");
          break;
        case "new-password":
          check(await signIn.resetPasswordEmailCode.submitPassword({ password, signOutOfOtherSessions: true }));
          await advanceSignIn();
          break;
        case "form":
          if (mode === "forgot-password") {
            check(await signIn.create({ identifier: email }));
            check(await signIn.resetPasswordEmailCode.sendCode());
            setStage("reset-code");
          } else if (mode === "signup") {
            const name = fullName(data.get("name"));
            const legalAccepted = data.get("legal") === "on" ? true : undefined;
            if (signUpContinuation) {
              const emailAddress = missingFields.includes("email_address") ? email : undefined;
              check(await signUp.update({
                ...(data.has("name") ? name : {}),
                emailAddress,
                legalAccepted,
              }));
            } else {
              check(await signUp.password({ emailAddress: email, password, ...name, legalAccepted }));
            }
            await advanceSignUp();
          } else {
            check(await signIn.password({ emailAddress: email, password }));
            await advanceSignIn();
          }
          break;
      }
    });
  }

  const chooseSocial = (strategy: "oauth_google" | "oauth_apple") => {
    void run(async () => {
      const attempt = mode === "signup" ? signUp : signIn;
      check(await attempt.sso({
        strategy,
        redirectCallbackUrl: accountAuthLink("/auth/sso-callback", returnUrl),
        redirectUrl: returnUrl,
      }));
    });
  };

  const isInitial = step === "form";
  const isSignUp = mode === "signup";
  const showSocial = isInitial && mode !== "forgot-password" && !signUpContinuation;
  const showName = isSignUp && isInitial && (!signUpContinuation ||
    missingFields.includes("first_name") || missingFields.includes("last_name"));
  const showEmail = isInitial && (!signUpContinuation || missingFields.includes("email_address"));
  const showPassword = step === "new-password" ||
    (isInitial && mode !== "forgot-password" && !signUpContinuation);
  const showCode = step === "reset-code" || step === "email-verification" || (step === "second-factor" && factor);
  const disabled = !isLoaded || busy;

  if (account.status === "authenticated") {
    return <AuthCard title="You’re Signed In"><Link className={styles.button} href={returnUrl}>Continue</Link></AuthCard>;
  }
  if (isSignedIn) {
    return (
      <AuthCard title="Finish Signing In">
        <p className={styles.notice} role="alert">{error || "We couldn’t connect this sign-in to your Privae account. Check that your primary email is verified or contact support."}</p>
        <button className={styles.button} type="button" onClick={account.signOut}>Sign out</button>
      </AuthCard>
    );
  }

  const title = {
    form: signUpContinuation ? "Finish Creating Your Account" : titles[mode],
    "email-verification": "Verify Your Email",
    "reset-code": "Verify Reset Code",
    "new-password": "Choose a New Password",
    "second-factor": "Verify Your Sign In",
  }[step];
  const submitLabel = {
    form: mode === "forgot-password" ? "Send Reset Code" : signUpContinuation ? "Continue" : titles[mode],
    "email-verification": "Verify Email",
    "reset-code": "Verify Code",
    "new-password": "Update Password",
    "second-factor": "Verify Sign In",
  }[step];
  const codeHint = step === "second-factor" && factor
    ? factorHints[factor]
    : "Enter the code sent to your email address.";

  return (
    <AuthCard title={title}>
      {showSocial && <AuthSocialButtons disabled={disabled} onChoose={chooseSocial} />}
      {error && <p role="alert" className={styles.notice}>{error}</p>}
      {showCode && (
        <p id="auth-code-hint" role="status" className={styles.notice}>{notice || codeHint}</p>
      )}
      {step === "second-factor" && !factor ? (
        <div className={styles.form}>
          <p className={styles.notice}>Choose how to verify this sign-in.</p>
          {factors.map((strategy) => (
            <button className={styles.button} key={strategy} type="button" disabled={disabled}
              onClick={() => void run(() => sendSecondFactor(strategy))}>
              {factorLabels[strategy]}
            </button>
          ))}
          {!factors.length && <p className={styles.notice}>Contact support to complete this sign-in.</p>}
        </div>
      ) : (
        <form key={step} className={styles.form} onSubmit={submit}>
          {showName && <AuthField field="name" />}
          {showEmail && <AuthField field="email" />}
          {showPassword && <AuthField field="password"
            label={step === "new-password" ? "New password" : undefined}
            autoComplete={isSignUp || step === "new-password" ? "new-password" : "current-password"} />}
          {showCode && <AuthField
            field="code"
            label={factor === "backup_code" ? "Backup code" : undefined}
            inputMode={factor === "backup_code" ? "text" : "numeric"}
            aria-describedby="auth-code-hint"
          />}
          {missingFields.includes("legal_accepted") && isInitial && (
            <label className={styles.acceptance}>
              <input type="checkbox" name="legal" required />
              <span>I agree to the <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>.</span>
            </label>
          )}
          <button type="submit" className={styles.button} disabled={disabled}>{busy ? "Please wait…" : submitLabel}</button>
        </form>
      )}
      {isSignUp && <div id="clerk-captcha" />}
      <div className={styles.links}>
        {isInitial && mode === "login" && <Link href={reset}>Forgot Password?</Link>}
        {resend && <button type="button" disabled={disabled} onClick={() => void run(async () => {
          check(await resend());
          setNotice("A new code was sent.");
        })}>Resend Code</button>}
        {step === "second-factor" && factor && <button type="button" disabled={disabled} onClick={() => setFactor(null)}>Choose Another Method</button>}
        {mode === "login" && isInitial ? <Link href={signup}>New Here? Create an Account</Link> :
          <Link href={login}>{isSignUp && isInitial ? "Already Have an Account? Sign In" : "Back to Sign In"}</Link>}
      </div>
    </AuthCard>
  );
}
