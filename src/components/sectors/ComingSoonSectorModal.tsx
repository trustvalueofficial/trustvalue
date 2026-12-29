"use client";

import React, { useState } from "react";
import { readStoredUser } from "@/lib/clientSession";
import { SignInPromptModal, type PromptUser } from "@/components/trustscorecomponent/SignInPromptModal";

export interface ComingSoonSectorModalProps {
  isOpen: boolean;
  onClose?: () => void;
  initialSectorName?: string;
  initialSectorSlug?: string;
  inline?: boolean;
}

function toSlug(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

export function ComingSoonSectorModal({
  isOpen,
  onClose,
  initialSectorName = "",
  initialSectorSlug = "general",
  inline = false,
}: ComingSoonSectorModalProps) {
  const [sectorName, setSectorName] = useState(initialSectorName || "Banking & Loans");
  const [brandName, setBrandName] = useState("");
  const [direction, setDirection] = useState<"increase" | "decrease">("increase");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedNote, setSubmittedNote] = useState<string | null>(null);
  const [showSignIn, setShowSignIn] = useState(false);

  if (!isOpen && !inline) return null;

  const submitPayload = async (user: { name: string; email?: string }) => {
    const cleanBrand = brandName.trim();
    const cleanSector = sectorName.trim() || "Upcoming Sector";
    const cleanMessage = message.trim();
    if (!cleanBrand || cleanBrand.length < 2) {
      setError("Please enter the brand name you want to target.");
      return;
    }
    if (!cleanMessage || cleanMessage.length < 8) {
      setError("Please enter a short query or reason (at least 8 characters).");
      return;
    }

    setSubmitting(true);
    setError(null);
    setSubmittedNote(null);

    const entitySlug = toSlug(cleanBrand) || "requested-brand";
    const industry = toSlug(initialSectorSlug || cleanSector) || "general";
    const rating = direction === "increase" ? 5 : 1;
    const formattedBody = `[Coming Soon Sector: ${cleanSector}] [${
      direction === "increase" ? "Increase Rating Request (5★)" : "Decrease Rating Request (1★)"
    }] ${cleanMessage}`;

    try {
      const res = await fetch("/api/trust-score/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entitySlug,
          entityName: cleanBrand,
          entityLevel: "BRAND",
          industry,
          rating,
          body: formattedBody,
          authorName: user.name || user.email,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        throw new Error(json?.message || "Could not submit your request. Please try again.");
      }

      setSubmittedNote(
        `Recorded for ${cleanBrand} (${cleanSector}) with a ${
          direction === "increase" ? "5★ positive" : "1★ negative"
        } rating signal. Thank you — this sector is coming soon!`
      );
      setBrandName("");
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const user = readStoredUser();
    if (!user?.email) {
      setShowSignIn(true);
      return;
    }
    void submitPayload(user);
  };

  const cardContent = (
    <div
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: "16px",
        border: "1px solid #E2E8F0",
        padding: "24px",
        maxWidth: inline ? "680px" : "520px",
        width: "100%",
        boxShadow: inline ? "0 10px 30px rgba(15,23,42,0.06)" : "0 20px 50px rgba(15,23,42,0.22)",
        position: "relative",
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px" }}>
        <div>
          <span
            style={{
              display: "inline-block",
              backgroundColor: "#FEF3C7",
              color: "#B45309",
              fontSize: "11px",
              fontWeight: 700,
              padding: "4px 10px",
              borderRadius: "999px",
              textTransform: "uppercase",
              letterSpacing: "0.04em",
              marginBottom: "8px",
            }}
          >
            Coming Soon · Insurance Live Now
          </span>
          <h3 style={{ margin: 0, fontSize: "20px", fontWeight: 700, color: "#0F172A" }}>
            Target a Brand &amp; Rating in Upcoming Sectors
          </h3>
          <p style={{ margin: "6px 0 0", fontSize: "13.5px", color: "#475569", lineHeight: 1.5 }}>
            We are currently focused exclusively on the <strong>Insurance</strong> sector. Other sectors are coming
            soon — drop your target brand, query, and whether its rating should increase or decrease.
          </p>
        </div>

        {!inline && (
          <button
            type="button"
            onClick={() => onClose?.()}
            aria-label="Close popup"
            style={{
              backgroundColor: "#F1F5F9",
              color: "#334155",
              borderRadius: "8px",
              padding: "6px 10px",
              fontSize: "14px",
              fontWeight: 700,
              cursor: "pointer",
              border: "none",
              flexShrink: 0,
            }}
          >
            ✕
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} style={{ marginTop: "18px", display: "flex", flexDirection: "column", gap: "12px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
          <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12.5px", fontWeight: 600, color: "#334155" }}>
            Sector (Coming Soon)
            <input
              type="text"
              value={sectorName}
              onChange={(e) => setSectorName(e.target.value)}
              placeholder="e.g., Banking, Healthcare, Telecom"
              style={{
                padding: "9px 12px",
                borderRadius: "8px",
                border: "1px solid #CBD5E1",
                fontSize: "13.5px",
                color: "#0F172A",
              }}
            />
          </label>
          <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12.5px", fontWeight: 600, color: "#334155" }}>
            Target Brand Name *
            <input
              type="text"
              required
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="e.g., HDFC Bank, Apollo, Airtel"
              style={{
                padding: "9px 12px",
                borderRadius: "8px",
                border: "1px solid #CBD5E1",
                fontSize: "13.5px",
                color: "#0F172A",
              }}
            />
          </label>
        </div>

        <div>
          <div style={{ fontSize: "12.5px", fontWeight: 600, color: "#334155", marginBottom: "6px" }}>
            Rating Signal *
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            <button
              type="button"
              onClick={() => setDirection("increase")}
              style={{
                flex: 1,
                padding: "9px 12px",
                borderRadius: "8px",
                fontSize: "13px",
                fontWeight: 600,
                cursor: "pointer",
                backgroundColor: direction === "increase" ? "#ECFDF5" : "#F8FAFC",
                color: direction === "increase" ? "#047857" : "#475569",
                border: direction === "increase" ? "1.5px solid #10B981" : "1px solid #CBD5E1",
              }}
            >
              ▲ Increase Rating (5★)
            </button>
            <button
              type="button"
              onClick={() => setDirection("decrease")}
              style={{
                flex: 1,
                padding: "9px 12px",
                borderRadius: "8px",
                fontSize: "13px",
                fontWeight: 600,
                cursor: "pointer",
                backgroundColor: direction === "decrease" ? "#FEF2F2" : "#F8FAFC",
                color: direction === "decrease" ? "#B91C1C" : "#475569",
                border: direction === "decrease" ? "1.5px solid #EF4444" : "1px solid #CBD5E1",
              }}
            >
              ▼ Decrease Rating (1★)
            </button>
          </div>
        </div>

        <label style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12.5px", fontWeight: 600, color: "#334155" }}>
          Your Query / Experience Message *
          <textarea
            required
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe your experience or why this brand's rating should be updated..."
            style={{
              padding: "10px 12px",
              borderRadius: "8px",
              border: "1px solid #CBD5E1",
              fontSize: "13.5px",
              color: "#0F172A",
              resize: "vertical",
            }}
          />
        </label>

        {error && (
          <div style={{ padding: "8px 12px", borderRadius: "8px", backgroundColor: "#FEF2F2", color: "#B91C1C", fontSize: "12.5px" }}>
            {error}
          </div>
        )}
        {submittedNote && (
          <div style={{ padding: "10px 12px", borderRadius: "8px", backgroundColor: "#ECFDF5", color: "#047857", fontSize: "13px", fontWeight: 500 }}>
            {submittedNote}
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "4px" }}>
          {!inline && (
            <button
              type="button"
              onClick={() => onClose?.()}
              style={{
                padding: "10px 16px",
                borderRadius: "8px",
                backgroundColor: "#F1F5F9",
                color: "#334155",
                fontSize: "13.5px",
                fontWeight: 600,
                cursor: "pointer",
                border: "none",
              }}
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={submitting}
            style={{
              padding: "10px 18px",
              borderRadius: "8px",
              backgroundColor: "#FF5A1F",
              color: "#FFFFFF",
              fontSize: "13.5px",
              fontWeight: 700,
              cursor: submitting ? "wait" : "pointer",
              border: "none",
              opacity: submitting ? 0.7 : 1,
            }}
          >
            {submitting ? "Submitting..." : "Submit Brand Request & Rating"}
          </button>
        </div>
      </form>

      <SignInPromptModal
        open={showSignIn}
        actionLabel="submit your brand request & rating"
        onClose={() => setShowSignIn(false)}
        onSuccess={(user: PromptUser) => {
          setShowSignIn(false);
          void submitPayload(user);
        }}
      />
    </div>
  );

  if (inline) {
    return cardContent;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={() => onClose?.()}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        backgroundColor: "rgba(15, 23, 42, 0.55)",
        backdropFilter: "blur(3px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
      }}
    >
      {cardContent}
    </div>
  );
}
