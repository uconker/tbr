import React from "react";
import { X } from "lucide-react";
import { T, displayFont, monoFont, STATUS_COLOR, STATUS_LABEL } from "../theme.js";

export default function DetailModal({ point, user, onClose }) {
  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(8,9,11,0.72)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 10,
        padding: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ background: T.surface, border: `1px solid ${T.hair}`, borderRadius: 12, padding: 22, width: 280, maxWidth: "100%" }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            {user.avatar_url ? (
              <img src={user.avatar_url} alt="" style={{ width: 30, height: 30, borderRadius: "50%", objectFit: "cover" }} />
            ) : (
              <span
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: "50%",
                  background: user.line_color || T.chrome,
                  color: T.void,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: displayFont,
                  fontWeight: 700,
                  fontSize: 13,
                }}
              >
                {(user.discord_username || "?")[0].toUpperCase()}
              </span>
            )}
            <div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{user.discord_username}</div>
              <div style={{ fontSize: 11.5, color: T.faint, fontFamily: monoFont }}>{point.week}</div>
            </div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: T.faint, cursor: "pointer" }}>
            <X size={17} />
          </button>
        </div>

        <div style={{ fontSize: 11.5, color: T.faint, marginTop: 16, textTransform: "uppercase", letterSpacing: "0.05em" }}>
          {point.valueLabel}
        </div>
        <div style={{ fontFamily: monoFont, fontSize: 28, fontWeight: 500 }}>
          {point.value} <span style={{ fontSize: 13, color: T.muted }}>{point.unit}</span>
        </div>

        {point.status && (
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              marginTop: 10,
              background: T.surface2,
              border: `1px solid ${T.hair}`,
              borderRadius: 20,
              padding: "4px 10px",
            }}
          >
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: STATUS_COLOR[point.status] }} />
            <span style={{ fontSize: 12, color: T.muted }}>{STATUS_LABEL[point.status]}</span>
          </div>
        )}

        {point.note && (
          <div style={{ marginTop: 14, fontSize: 12.5, color: T.muted, fontStyle: "italic" }}>"{point.note}"</div>
        )}

        {point.photoUrl && (
          <img
            src={point.photoUrl}
            alt="Progress"
            style={{ marginTop: 14, width: "100%", maxHeight: 240, objectFit: "cover", borderRadius: 7, border: `1px solid ${T.hair}` }}
          />
        )}
      </div>
    </div>
  );
}
