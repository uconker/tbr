import React, { useState } from "react";
import { X } from "lucide-react";
import { T, displayFont, bodyFont, COLOR_CHOICES } from "../theme.js";

export default function SettingsForm({ myProfile, mode, onSave, onCancel }) {
  const [heightCm, setHeightCm] = useState(myProfile?.height_cm || "");
  const [lineColor, setLineColor] = useState(myProfile?.line_color || COLOR_CHOICES[0]);
  const [units, setUnits] = useState(myProfile?.units || "metric");
  const [saving, setSaving] = useState(false);

  const isOnboarding = mode === "onboarding";

  const inputStyle = {
    width: "100%",
    background: T.surface2,
    border: `1px solid ${T.hair}`,
    color: T.text,
    fontFamily: bodyFont,
    fontSize: 16,
    borderRadius: 7,
    padding: "9px 11px",
    boxSizing: "border-box",
  };
  const labelStyle = {
    fontSize: 11.5,
    color: T.muted,
    marginBottom: 6,
    display: "block",
    textTransform: "uppercase",
    letterSpacing: "0.04em",
  };

  async function handleSave() {
    setSaving(true);
    try {
      await onSave({ height_cm: heightCm ? Number(heightCm) : null, line_color: lineColor, units });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      style={{
        padding: "22px 20px 32px",
        paddingTop: "calc(env(safe-area-inset-top, 0px) + 22px)",
        maxWidth: 420,
        margin: "0 auto",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <div style={{ fontFamily: displayFont, fontWeight: 700, fontSize: 18 }}>
          {isOnboarding ? "One quick thing" : "Settings"}
        </div>
        {!isOnboarding && (
          <button onClick={onCancel} style={{ background: "none", border: "none", color: T.faint, cursor: "pointer" }}>
            <X size={18} />
          </button>
        )}
      </div>
      {isOnboarding && (
        <div style={{ color: T.muted, fontSize: 13, marginBottom: 22 }}>
          Set your height (used for BMI) and pick a color for your line on the graph. You can change these anytime.
        </div>
      )}
      {!isOnboarding && <div style={{ height: 22 }} />}

      <label style={labelStyle}>Height (cm)</label>
      <input
        type="number"
        value={heightCm}
        onChange={(e) => setHeightCm(e.target.value)}
        placeholder="e.g. 178"
        style={{ ...inputStyle, marginBottom: 18 }}
      />

      <label style={labelStyle}>Units</label>
      <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
        {["metric", "imperial"].map((u) => (
          <button
            key={u}
            onClick={() => setUnits(u)}
            style={{
              flex: 1,
              padding: "8px 0",
              borderRadius: 7,
              border: `1px solid ${units === u ? T.chrome : T.hair}`,
              background: units === u ? T.surface2 : "transparent",
              color: units === u ? T.text : T.faint,
              fontFamily: bodyFont,
              fontSize: 12.5,
              cursor: "pointer",
              textTransform: "capitalize",
            }}
          >
            {u === "metric" ? "Metric (kg / cm)" : "Imperial (lb / in)"}
          </button>
        ))}
      </div>

      <label style={labelStyle}>Line color</label>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 12, alignItems: "center" }}>
        {COLOR_CHOICES.map((c) => (
          <button
            key={c}
            onClick={() => setLineColor(c)}
            style={{
              width: 34,
              height: 34,
              borderRadius: "50%",
              background: c,
              border: lineColor === c ? `3px solid ${T.text}` : `3px solid transparent`,
              cursor: "pointer",
              boxShadow: lineColor === c ? `0 0 0 2px ${T.void}` : "none",
            }}
          />
        ))}

        {/* Full palette — opens the device's native color picker (works on mobile too) */}
        <label
          title="Pick any color"
          style={{
            width: 34,
            height: 34,
            borderRadius: "50%",
            cursor: "pointer",
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: !COLOR_CHOICES.includes(lineColor) ? lineColor : T.surface2,
            border: !COLOR_CHOICES.includes(lineColor) ? `3px solid ${T.text}` : `1px dashed ${T.hair}`,
            boxShadow: !COLOR_CHOICES.includes(lineColor) ? `0 0 0 2px ${T.void}` : "none",
            fontSize: 15,
            color: T.faint,
          }}
        >
          {COLOR_CHOICES.includes(lineColor) ? "+" : ""}
          <input
            type="color"
            value={lineColor}
            onChange={(e) => setLineColor(e.target.value)}
            style={{
              position: "absolute",
              inset: 0,
              opacity: 0,
              cursor: "pointer",
              width: "100%",
              height: "100%",
            }}
          />
        </label>
      </div>
      <div style={{ fontSize: 11.5, color: T.faint, marginBottom: 26 }}>
        Tap the dashed circle for any color, or pick a preset above
      </div>

      <div style={{ display: "flex", gap: 10 }}>
        {!isOnboarding && (
          <button
            onClick={onCancel}
            style={{
              flex: 1,
              background: "transparent",
              border: `1px solid ${T.hair}`,
              color: T.muted,
              fontFamily: bodyFont,
              fontSize: 13,
              padding: "11px 0",
              borderRadius: 7,
              cursor: "pointer",
            }}
          >
            Cancel
          </button>
        )}
        <button
          disabled={saving}
          onClick={handleSave}
          style={{
            flex: isOnboarding ? 1 : 2,
            background: T.chrome,
            border: "none",
            color: T.void,
            fontFamily: bodyFont,
            fontWeight: 600,
            fontSize: 13,
            padding: "11px 0",
            borderRadius: 7,
            cursor: saving ? "not-allowed" : "pointer",
          }}
        >
          {saving ? "Saving…" : isOnboarding ? "Continue" : "Save"}
        </button>
      </div>
    </div>
  );
}
