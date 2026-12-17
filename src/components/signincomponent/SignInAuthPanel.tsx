"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, CheckCircle2, RefreshCw, Star } from "lucide-react";
import { paths } from "@/lib/routing";

type AuthMode = "login" | "signup";

interface SignedInUser {
  id?: string;
  name: string;
  phone?: string;
  email?: string;
}

/** Left-side dark-navy Name & Email sign-in panel (OTP bypassed for now). */
export function SignInAuthPanel() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [existingSession, setExistingSession] = useState<SignedInUser | null>(null);
  const [verifiedUser, setVerifiedUser] = useState<SignedInUser | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("tv-user");
      if (raw) {
        setExistingSession(JSON.parse(raw));
      }
    } catch {}
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      setError("Enter your name (at least 2 characters).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Enter a valid email address.");
      return;
    }
    if (!agreeTerms) {
      setError("Please confirm you are 18+ and accept the Terms and Privacy Notice.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "quick-signin",
          name: cleanName,
          email: cleanEmail,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok || !json?.user) {
        setError(json?.error || "Unable to sign in. Please try again.");
        return;
      }

      const loggedUser: SignedInUser = json.user;
      try {
        localStorage.setItem("tv-user", JSON.stringify(loggedUser));
        window.dispatchEvent(new Event("tv-user-updated"));
      } catch {}

      setMode(json.mode || mode);
      setVerifiedUser(loggedUser);
      setExistingSession(loggedUser);
      setDone(true);

      setTimeout(() => {
        router.push("/");
      }, 900);
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = () => {
    void fetch("/api/auth/otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    }).catch(() => undefined);
    try {
      localStorage.removeItem("tv-user");
      window.dispatchEvent(new Event("tv-user-updated"));
    } catch {}
    setExistingSession(null);
    setVerifiedUser(null);
    setDone(false);
    setError("");
  };

  return (
    <div className="flex flex-col justify-center px-5 py-5 sm:px-10 sm:py-6 lg:px-14 h-full">
      <div className="w-full max-w-[420px] mx-auto">
        <div className="flex items-center gap-2.5 mb-5">
          <span
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg shrink-0"
            style={{
              backgroundColor: "#FF5A0A",
              boxShadow: "0 4px 14px rgba(255, 90, 10, 0.35)",
            }}
          >
            <Star size={16} fill="#FFFFFF" color="#FFFFFF" />
          </span>
          <span className="text-lg font-extrabold tracking-tight" style={{ color: "#FFFFFF" }}>
            TrustValue
          </span>
        </div>

        {existingSession && !done ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl p-6 space-y-5"
            style={{
              backgroundColor: "rgba(255, 255, 255, 0.04)",
              border: "1px solid rgba(255, 255, 255, 0.14)",
            }}
          >
            <div className="flex items-center gap-3.5">
              <div
                className="h-12 w-12 rounded-full flex items-center justify-center font-extrabold text-lg shrink-0"
                style={{ backgroundColor: "#FF5A0A", color: "#FFFFFF" }}
              >
                {existingSession.name.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: "#8FA2C7" }}>
                  Active Account
                </p>
                <h1 className="text-xl font-extrabold truncate" style={{ color: "#FFFFFF" }}>
                  {existingSession.name}
                </h1>
                <p className="text-xs truncate" style={{ color: "#9FB0D0" }}>
                  {existingSession.email || (existingSession.phone ? `+91 ${existingSession.phone}` : "")}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <Link
                href={paths.home()}
                className="flex-1 inline-flex items-center justify-center gap-2 text-sm font-bold no-underline hover:opacity-95 transition-opacity"
                style={{
                  backgroundColor: "#FF5A0A",
                  color: "#FFFFFF",
                  padding: "12px 18px",
                  borderRadius: "12px",
                  boxShadow: "0 8px 24px -6px rgba(255, 90, 10, 0.6)",
                }}
              >
                <span>Continue to TrustValue</span>
                <ArrowRight size={15} />
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.08)",
                  color: "#FFFFFF",
                  border: "1px solid rgba(255, 255, 255, 0.15)",
                  padding: "12px 16px",
                  borderRadius: "12px",
                  fontSize: "13px",
                  fontWeight: 700,
                }}
                className="hover:bg-white/15 transition-colors"
              >
                Switch account
              </button>
            </div>
          </motion.div>
        ) : (
          <AnimatePresence mode="wait">
            {!done ? (
              <motion.div
                key="step-form"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.24, ease: "easeOut" }}
              >
                <div
                  className="grid grid-cols-2 p-1 rounded-xl mb-5"
                  role="tablist"
                  aria-label="Account mode"
                  style={{
                    backgroundColor: "rgba(255, 255, 255, 0.03)",
                    border: "1px solid rgba(255, 255, 255, 0.14)",
                  }}
                >
                  {(
                    [
                      { id: "login", label: "Log in" },
                      { id: "signup", label: "Sign up" },
                    ] as const
                  ).map((item) => {
                    const active = mode === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          setMode(item.id);
                          setError("");
                        }}
                        style={{
                          position: "relative",
                          minHeight: "40px",
                          padding: "8px 14px",
                          borderRadius: "9px",
                          fontSize: "13.5px",
                          fontWeight: active ? 700 : 600,
                          color: active ? "#FFFFFF" : "#8FA2C7",
                          backgroundColor: "transparent",
                        }}
                        className="relative inline-flex items-center justify-center whitespace-nowrap transition-colors hover:text-white"
                      >
                        {active && (
                          <motion.span
                            layoutId="signin-mode-pill"
                            transition={{ type: "spring", stiffness: 360, damping: 30 }}
                            className="absolute inset-0 rounded-[9px]"
                            style={{
                              backgroundColor: "rgba(255, 255, 255, 0.08)",
                              border: "1px solid rgba(255, 255, 255, 0.12)",
                            }}
                          />
                        )}
                        <span className="relative z-10">{item.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mb-5">
                  <h1
                    className="text-[28px] sm:text-[32px] font-extrabold tracking-tight leading-tight"
                    style={{ color: "#FFFFFF", margin: 0 }}
                  >
                    {mode === "login" ? "Welcome back" : "Create your account"}
                  </h1>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed" style={{ color: "#94A3C0" }}>
                    Enter your name and email to continue.
                  </p>
                </div>

                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div>
                    <label
                      htmlFor="auth-name"
                      className="block text-xs sm:text-[13px] font-bold mb-2"
                      style={{ color: "#FFFFFF" }}
                    >
                      Your name
                    </label>
                    <div
                      className="flex items-center h-12 rounded-xl overflow-hidden transition-colors focus-within:border-[#FF5A0A]"
                      style={{
                        backgroundColor: "rgba(255, 255, 255, 0.03)",
                        border: "1px solid rgba(255, 255, 255, 0.16)",
                      }}
                    >
                      <input
                        id="auth-name"
                        type="text"
                        autoComplete="name"
                        maxLength={40}
                        placeholder="e.g. Priya Sharma"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          setError("");
                        }}
                        className="w-full h-full px-4 bg-transparent text-sm font-medium focus:outline-none placeholder:text-[#6E81A8]"
                        style={{ color: "#FFFFFF" }}
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="auth-email"
                      className="block text-xs sm:text-[13px] font-bold mb-2"
                      style={{ color: "#FFFFFF" }}
                    >
                      Email address
                    </label>
                    <div
                      className="flex items-center h-12 rounded-xl overflow-hidden transition-colors focus-within:border-[#FF5A0A]"
                      style={{
                        backgroundColor: "rgba(255, 255, 255, 0.03)",
                        border: "1px solid rgba(255, 255, 255, 0.16)",
                      }}
                    >
                      <input
                        id="auth-email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setError("");
                        }}
                        className="w-full h-full px-4 bg-transparent text-sm font-medium focus:outline-none placeholder:text-[#6E81A8]"
                        style={{ color: "#FFFFFF" }}
                      />
                    </div>
                  </div>

                  <label className="flex items-center gap-2.5 text-xs cursor-pointer select-none">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={agreeTerms}
                      onClick={() => setAgreeTerms((v) => !v)}
                      style={{
                        width: "18px",
                        height: "18px",
                        borderRadius: "5px",
                        backgroundColor: agreeTerms ? "#FF5A0A" : "transparent",
                        border: agreeTerms ? "1px solid #FF5A0A" : "1px solid rgba(255,255,255,0.3)",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        padding: 0,
                      }}
                    >
                      {agreeTerms && <Check size={12} strokeWidth={3} color="#FFFFFF" />}
                    </button>
                    <span style={{ color: "#9FB0D0" }}>
                      I&apos;m 18+ and accept the{" "}
                      <Link
                        href={paths.termsAndcondition()}
                        className="font-bold underline"
                        style={{ color: "#FFFFFF" }}
                      >
                        Terms
                      </Link>{" "}
                      and{" "}
                      <Link
                        href={paths.termsAndcondition()}
                        className="font-bold underline"
                        style={{ color: "#FFFFFF" }}
                      >
                        Privacy Notice
                      </Link>
                      .
                    </span>
                  </label>

                  {error && (
                    <div
                      role="alert"
                      className="rounded-xl px-3.5 py-2 text-xs font-semibold"
                      style={{
                        backgroundColor: "rgba(208, 34, 10, 0.18)",
                        border: "1px solid rgba(255, 122, 92, 0.45)",
                        color: "#FFB4A6",
                      }}
                    >
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    style={{
                      width: "100%",
                      minHeight: "48px",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "8px",
                      padding: "13px 20px",
                      backgroundColor: "#FF5A0A",
                      color: "#FFFFFF",
                      borderRadius: "12px",
                      fontSize: "14.5px",
                      fontWeight: 700,
                      border: "none",
                      cursor: loading ? "wait" : "pointer",
                      boxShadow: "0 10px 28px -6px rgba(255, 90, 10, 0.65)",
                    }}
                    className="hover:brightness-110 transition-all active:scale-[0.99] disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <RefreshCw size={15} className="animate-spin" />
                        <span>Signing in...</span>
                      </>
                    ) : (
                      <>
                        <span>{mode === "login" ? "Continue to TrustValue" : "Create Account"}</span>
                        <ArrowRight size={15} />
                      </>
                    )}
                  </button>
                </form>
              </motion.div>
            ) : (
              verifiedUser && (
                <motion.div
                  key="step-success"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className="rounded-2xl p-7 text-center space-y-4"
                  style={{
                    backgroundColor: "rgba(255, 255, 255, 0.04)",
                    border: "1px solid rgba(255, 255, 255, 0.14)",
                  }}
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 18 }}
                    className="mx-auto h-14 w-14 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: "rgba(47, 208, 138, 0.16)", color: "#2FD08A" }}
                  >
                    <CheckCircle2 size={30} />
                  </motion.div>

                  <div>
                    <h1 className="text-xl sm:text-2xl font-extrabold" style={{ color: "#FFFFFF" }}>
                      Welcome, {verifiedUser.name}
                    </h1>
                    <p className="mt-1.5 text-xs sm:text-sm" style={{ color: "#94A3C0" }}>
                      Signed in as {verifiedUser.email}. Redirecting to TrustValue...
                    </p>
                  </div>

                  <Link
                    href={paths.home()}
                    className="inline-flex items-center justify-center gap-2 text-sm font-bold no-underline hover:opacity-95"
                    style={{
                      backgroundColor: "#FF5A0A",
                      color: "#FFFFFF",
                      padding: "12px 22px",
                      borderRadius: "12px",
                      boxShadow: "0 8px 24px -6px rgba(255, 90, 10, 0.6)",
                    }}
                  >
                    <span>Go to Home now</span>
                    <ArrowRight size={15} />
                  </Link>
                </motion.div>
              )
            )}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
