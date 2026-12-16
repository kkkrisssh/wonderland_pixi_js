"use client";

import { useEffect, useRef } from "react";
import { DocBody, type DocKey, DRAFT_NOTE } from "./docs";

const TITLES: Record<DocKey, string> = { terms: "Terms & Conditions", privacy: "Privacy Policy" };

/** Full Terms or Privacy Policy in a pop-up. Escape and the backdrop close it. */
export function DocDialog({
  doc,
  onClose,
  onSwitch,
}: {
  doc: DocKey | null;
  onClose: () => void;
  onSwitch: (d: DocKey) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (doc && !d.open) d.showModal();
    if (!doc && d.open) d.close();
    if (body.current) body.current.scrollTop = 0;
  }, [doc]);

  const other: DocKey = doc === "privacy" ? "terms" : "privacy";
  return (
    <dialog
      ref={ref}
      className="doc-dialog"
      aria-labelledby="doc-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div style={{ padding: "22px 26px", display: "flex", flexDirection: "column", maxHeight: "86vh" }}>
        <h2 id="doc-title">{doc ? TITLES[doc] : ""}</h2>
        <p style={{ fontSize: 14, opacity: 0.7, margin: "2px 0 10px" }}>{DRAFT_NOTE}</p>
        <div ref={body} tabIndex={0} style={{ overflowY: "auto", flex: 1, paddingRight: 8 }}>
          {doc && <DocBody doc={doc} />}
        </div>
        <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", marginTop: 16, flexWrap: "wrap" }}>
          <button className="doc-btn" type="button" onClick={() => onSwitch(other)}>
            {TITLES[other]}
          </button>
          <button className="doc-btn primary" type="button" onClick={onClose} autoFocus>
            Got it
          </button>
        </div>
      </div>
    </dialog>
  );
}
