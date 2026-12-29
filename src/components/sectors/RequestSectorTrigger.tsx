"use client";

import React, { useState } from "react";
import { ComingSoonSectorModal } from "./ComingSoonSectorModal";

export function RequestSectorTrigger({
  buttonLabel = "Request Another Sector or Brand",
  initialSectorName = "",
}: {
  buttonLabel?: string;
  initialSectorName?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        style={{
          padding: "10px 18px",
          borderRadius: "10px",
          backgroundColor: "#FF5A1F",
          color: "#FFFFFF",
          fontSize: "13.5px",
          fontWeight: 700,
          cursor: "pointer",
          border: "none",
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
        }}
      >
        <span>{buttonLabel}</span>
      </button>

      <ComingSoonSectorModal
        isOpen={open}
        onClose={() => setOpen(false)}
        initialSectorName={initialSectorName}
      />
    </>
  );
}
