"use client";

import React, { useState } from "react";
import { X, UserCheck, ArrowRight } from "lucide-react";

export interface PromptUser {
  id: string;
  name: string;
  phone?: string;
  email?: string;
}

interface SignInPromptModalProps {
  open: boolean;
  actionLabel?: string;
  onClose: () => void;
  onSuccess: (user: PromptUser) => void;
}

/**
 * Lightweight inline sign-in / account creation modal capturing Name + Email
 * (no OTP step) before completing a pending rating or discussion submission.
 */
export function SignInPromptModal({
  open,
  actionLabel = "submit your rating",
  onClose,
  onSuccess,
}: SignInPromptModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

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
      const data = await res.json();
      if (!data?.ok || !data?.user) {
        setError(data?.error || "Could not sign you in.");
        setLoading(false);
        return;
      }

      try {
        localStorage.setItem("tv-user", JSON.stringify(data.user));
        window.dispatchEvent(new Event("tv-user-updated"));
      } catch {
        // Ignore storage errors in restricted contexts
      }

      setLoading(false);
      onSuccess(data.user as PromptUser);
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tv-signin-modal-title"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        backgroundColor: "rgba(6, 19, 47, 0.62)",
        backdropFilter: "blur(4px)",
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "410px",
          backgroundColor: "#FFFFFF",
          borderRadius: "20px",
          border: "1px solid #DCE2EB",
          boxShadow: "0 24px 48px rgba(6, 19, 47, 0.28)",
          padding: "24px",
          position: "relative",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sign in dialog"
          style={{
            position: "absolute",
            top: "14px",
            right: "14px",
            width: "32px",
            height: "32px",
            borderRadius: "9999px",
            backgroundColor: "#F1F5F9",
            color: "#46526B",
            border: "none",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            padding: "0",
          }}
        >
          <X className="w-4 h-4" />
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
          <span
            style={{
              width: "30px",
              height: "30px",
              borderRadius: "9999px",
              backgroundColor: "#FFF5EB",
              color: "#FF5A0A",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <UserCheck className="w-4 h-4" />
          </span>
          <span style={{ fontSize: "12px", fontWeight: 700, color: "#FF5A0A", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Quick Sign In
          </span>
        </div>

        <h3
          id="tv-signin-modal-title"
          style={{ margin: "0 0 6px", fontSize: "20px", fontWeight: 800, color: "#071B46", lineHeight: 1.25 }}
        >
          Enter your name &amp; email
        </h3>
        <p style={{ margin: "0 0 18px", fontSize: "13px", color: "#46526B", lineHeight: 1.5 }}>
          Sign in in seconds to {actionLabel}. Your submission completes right after.
        </p>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div>
            <label
              htmlFor="tv-modal-name"
              style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#071B46", marginBottom: "6px" }}
            >
              Your Name
            </label>
            <input
              id="tv-modal-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError("");
              }}
              placeholder="e.g. Priya Sharma"
              autoFocus
              style={{
                width: "100%",
                padding: "11px 12px",
                borderRadius: "10px",
                border: "1px solid #CBD5E1",
                fontSize: "14px",
                color: "#071B46",
                backgroundColor: "#FFFFFF",
                outline: "none",
                boxSizing: "border-box",
              }}
            />
          </div>

          <div>
            <label
              htmlFor="tv-modal-email"
              style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#071B46", marginBottom: "6px" }}
            >
              Email Address
            </label>
            <input
              id="tv-modal-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
              placeholder="you@example.com"
              style={{
                width: "100%",
                padding: "11px 12px",
                borderRadius: "10px",
                border: "1px solid #CBD5E1",
                fontSize: "14px",
                color: "#071B46",
                backgroundColor: "#FFFFFF",
                outline: "none",
                boxSizing: "border-box",
              }}
            />
          </div>

          {error && (
            <div
              style={{
                padding: "9px 12px",
                borderRadius: "10px",
                backgroundColor: "#FEF2F2",
                border: "1px solid #FECACA",
                color: "#B91C1C",
                fontSize: "12.5px",
                fontWeight: 600,
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: "4px",
              width: "100%",
              padding: "12px 16px",
              backgroundColor: "#FF5A0A",
              color: "#06132F",
              borderRadius: "9999px",
              border: "none",
              fontSize: "14px",
              fontWeight: 800,
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.7 : 1,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
            }}
          >
            {loading ? "Signing in..." : "Continue & Submit"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
