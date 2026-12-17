"use client";

import React, { useEffect, useState } from "react";
import { MessageSquare, Send } from "lucide-react";
import { SignInPromptModal, type PromptUser } from "@/components/trustscorecomponent";

export interface CommentItem {
  name: string;
  date: string;
  content: string;
}

interface BlogDiscussionSectionProps {
  comments: CommentItem[];
  onAddComment: (comment: { name: string; email?: string; content: string }) => Promise<boolean | void> | void;
}

export function BlogDiscussionSection({
  comments,
  onAddComment,
}: BlogDiscussionSectionProps) {
  const [signedInUser, setSignedInUser] = useState<PromptUser | null>(null);
  const [commentText, setCommentText] = useState("");
  const [submittedMessage, setSubmittedMessage] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const syncUser = () => {
      try {
        const raw = localStorage.getItem("tv-user");
        setSignedInUser(raw ? (JSON.parse(raw) as PromptUser) : null);
      } catch {
        setSignedInUser(null);
      }
    };
    syncUser();
    window.addEventListener("tv-user-updated", syncUser);
    window.addEventListener("storage", syncUser);
    return () => {
      window.removeEventListener("tv-user-updated", syncUser);
      window.removeEventListener("storage", syncUser);
    };
  }, []);

  const submitCommentNow = async (user: PromptUser) => {
    const trimmed = commentText.trim();
    if (!trimmed || submitting) return;

    setSubmitting(true);
    try {
      const ok = await onAddComment({
        name: user.name,
        email: user.email,
        content: trimmed,
      });
      if (ok === false) {
        setAuthModalOpen(true);
        return;
      }
      setCommentText("");
      setSubmittedMessage(true);
      setTimeout(() => setSubmittedMessage(false), 4000);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || submitting) return;

    if (!signedInUser) {
      setAuthModalOpen(true);
      return;
    }

    await submitCommentNow(signedInUser);
  };

  return (
    <>
      <div
        id="discussion"
        className="scroll-mt-24 bg-white border border-[#DCE2EB] rounded-2xl p-5 sm:p-6 mb-6 shadow-xs"
      >
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div className="flex items-center gap-1.5">
            <MessageSquare size={16} className="text-[#071B46]" />
            <h2
              id="sec-discussion-queries"
              style={{
                fontSize: "18px",
                fontWeight: 800,
                color: "#071B46",
                lineHeight: 1.25,
                margin: 0,
                letterSpacing: "-0.2px",
              }}
            >
              Discussion &amp; Queries ({comments.length})
            </h2>
          </div>
          <span className="text-[10px] text-[#667085] font-medium bg-[#EEF2F7] px-2 py-0.5 rounded-full">
            Moderated
          </span>
        </div>

        {/* Existing comments (scrollable after 3 items) */}
        <div
          data-lenis-prevent={comments.length > 3 ? true : undefined}
          data-lenis-prevent-wheel={comments.length > 3 ? true : undefined}
          data-lenis-prevent-touch={comments.length > 3 ? true : undefined}
          className="flex flex-col gap-2.5 mb-5"
          style={
            comments.length > 3
              ? {
                  maxHeight: "265px",
                  overflowY: "auto",
                  overscrollBehavior: "contain",
                  WebkitOverflowScrolling: "touch",
                  paddingRight: "6px",
                  scrollbarWidth: "thin",
                }
              : undefined
          }
        >
          {comments.map((c, i) => (
            <div key={i} className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3 shrink-0">
              <div className="flex justify-between items-center mb-1">
                <strong style={{ fontSize: "13px", color: "#071B46" }} className="font-bold">
                  {c.name}
                </strong>
                <span className="text-[10px] text-[#667085]">{c.date}</span>
              </div>
              <p style={{ fontSize: "13px", lineHeight: 1.5, color: "#334155", margin: 0 }}>
                {c.content}
              </p>
            </div>
          ))}
        </div>

        {/* Comment submission form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
          <h4 style={{ fontSize: "13px", fontWeight: 700, color: "#071B46", margin: 0 }}>
            Leave a query or observation
          </h4>
          {submittedMessage && (
            <div className="p-2.5 bg-[#ECFDF5] border border-[#A7F3D0] rounded-lg text-[#065F46] text-xs font-semibold">
              Thank you! Your comment has been posted and saved.
            </div>
          )}
          <textarea
            rows={3}
            placeholder="Write your observation or statutory query..."
            required
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            style={{ fontSize: "13px" }}
            className="p-2 px-3 rounded-lg bg-white border border-[#CBD5E1] text-[#071B46] placeholder-[#94A3B8] focus:outline-none focus:border-[#FF5A0A] resize-y"
          />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "10px" }}>
            <span style={{ fontSize: "11.5px", color: "#64748B" }}>
              {signedInUser
                ? `Commenting as ${signedInUser.name} ✓`
                : "Sign in on submit · Name & email only"}
            </span>
            <button
              type="submit"
              disabled={submitting}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                padding: "10px 22px",
                backgroundColor: "#071B46",
                color: "#FFFFFF",
                borderRadius: "10px",
                fontSize: "13px",
                fontWeight: 700,
                border: "none",
                cursor: submitting ? "not-allowed" : "pointer",
                transition: "all 0.15s ease",
              }}
              className="self-start shadow-xs hover:!bg-[#FF5A0A] hover:!text-white active:scale-[0.98]"
            >
              <Send size={14} className="shrink-0 text-white" />
              <span>{submitting ? "Submitting..." : "Submit Query"}</span>
            </button>
          </div>
        </form>
      </div>

      <SignInPromptModal
        open={authModalOpen}
        actionLabel="post your comment"
        onClose={() => setAuthModalOpen(false)}
        onSuccess={(user) => {
          setSignedInUser(user);
          setAuthModalOpen(false);
          void submitCommentNow(user);
        }}
      />
    </>
  );
}
