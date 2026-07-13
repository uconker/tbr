import React from "react";
import { LogIn } from "lucide-react";
import { T, displayFont, bodyFont } from "../theme.js";

export default function LoginScreen({ onLogin }) {
  return (
    <div
      className="tbr-login"
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 28,
        padding: 24,
      }}
    >
      <div style={{ textAlign: "center" }}>
        <div style={{ fontFamily: displayFont, fontWeight: 700, fontSize: 34, letterSpacing: "-0.01em" }}>
          <span style={{ color: T.chrome }}>T</span>B<span style={{ color: T.chrome }}>R</span>
        </div>
        <div style={{ color: T.muted, fontSize: 13.5, marginTop: 6 }}>The Bulking Room — shared progress</div>
      </div>
      <button
        onClick={onLogin}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          background: T.surface2,
          border: `1px solid ${T.hair}`,
          color: T.text,
          padding: "12px 22px",
          borderRadius: 8,
          fontFamily: bodyFont,
          fontSize: 14.5,
          fontWeight: 500,
          cursor: "pointer",
        }}
      >
        <LogIn size={17} strokeWidth={2} />
        Continue with Discord
      </button>
      <div style={{ color: T.faint, fontSize: 12, textAlign: "center", maxWidth: 260 }}>
        Your username and avatar come from Discord automatically
      </div>
    </div>
  );
}
