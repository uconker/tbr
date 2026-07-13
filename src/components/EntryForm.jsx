import React, { useState } from "react";
import { X, Camera } from "lucide-react";
import { T, displayFont, bodyFont, STATUS_COLOR, STATUS_LABEL, MEASUREMENTS } from "../theme.js";

export default function EntryForm({ myProfile, onSave, onCancel }) {
  const [weight, setWeight] = useState("");
  const [date, setDate] = useState("");
  const [status, setStatus] = useState(myProfile?.status || "maintain");
  const [note, setNote] = useState("");
  const [photoFile, setPhotoFile] = useState(null);
  const [showMeasurements, setShowMeasurements] = useState(false);
  const [measurements, setMeasurements] = useState({});
  const [saving, setSaving] = useState(false);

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
    const cleaned = {};
    Object.entries(measurements).forEach(([k, v]) => {
      if (v) cleaned[k] = Number(v);
    });
    try {
      await onSave({
        weight: Number(weight),
        date: date || new Date().toISOString().slice(0, 10),
        status,
        note,
        measurements: cleaned,
        photoFile,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      style={{
        padding: "22px 20px 32px",
        paddingTop: "calc(env(safe-area-inset-top, 0px) + 22px)",
        maxWidth: 480,
        margin: "0 auto",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
        <div style={{ fontFamily: displayFont, fontWeight: 700, fontSize: 18 }}>Log today</div>
        <button onClick={onCancel} style={{ background: "none", border: "none", color: T.faint, cursor: "pointer" }}>
          <X size={18} />
        </button>
      </div>

      <label style={labelStyle}>Weight (kg)</label>
      <input
        type="number"
        value={weight}
        onChange={(e) => setWeight(e.target.value)}
        placeholder="e.g. 76.4"
        style={{ ...inputStyle, marginBottom: 18 }}
      />

      <label style={labelStyle}>Date (optional — leave blank for today)</label>
      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        max={new Date().toISOString().slice(0, 10)}
        style={{ ...inputStyle, marginBottom: 18, colorScheme: "dark" }}
      />

      <label style={labelStyle}>Status</label>
      <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
        {["bulk", "maintain", "cut"].map((s) => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              padding: "8px 0",
              borderRadius: 7,
              border: `1px solid ${status === s ? STATUS_COLOR[s] : T.hair}`,
              background: status === s ? T.surface2 : "transparent",
              color: status === s ? T.text : T.faint,
              fontFamily: bodyFont,
              fontSize: 12.5,
              cursor: "pointer",
            }}
          >
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: STATUS_COLOR[s] }} />
            {STATUS_LABEL[s]}
          </button>
        ))}
      </div>

      <button
        onClick={() => setShowMeasurements((v) => !v)}
        style={{
          background: "none",
          border: "none",
          color: T.chrome,
          fontFamily: bodyFont,
          fontSize: 12.5,
          fontWeight: 600,
          cursor: "pointer",
          padding: 0,
          marginBottom: showMeasurements ? 12 : 18,
        }}
      >
        {showMeasurements ? "− Hide measurements (optional)" : "+ Add measurements (optional)"}
      </button>

      {showMeasurements && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 18 }}>
          {MEASUREMENTS.map((m) => (
            <div key={m.key}>
              <label style={labelStyle}>{m.label} (cm)</label>
              <input
                type="number"
                value={measurements[m.key] || ""}
                onChange={(e) => setMeasurements((prev) => ({ ...prev, [m.key]: e.target.value }))}
                style={inputStyle}
              />
            </div>
          ))}
        </div>
      )}

      <label style={labelStyle}>Note (optional)</label>
      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="How did it feel today?"
        rows={3}
        style={{ ...inputStyle, marginBottom: 18, resize: "none", fontFamily: bodyFont }}
      />

      <label
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          width: "100%",
          background: photoFile ? T.surface2 : "transparent",
          border: `1px dashed ${photoFile ? T.chrome : T.hair}`,
          color: photoFile ? T.text : T.faint,
          fontFamily: bodyFont,
          fontSize: 12.5,
          padding: "12px 14px",
          borderRadius: 7,
          cursor: "pointer",
          marginBottom: 22,
        }}
      >
        <Camera size={16} />
        {photoFile ? photoFile.name : "Attach a progress photo"}
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
          style={{ display: "none" }}
        />
      </label>

      <div style={{ display: "flex", gap: 10 }}>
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
        <button
          disabled={!weight || saving}
          onClick={handleSave}
          style={{
            flex: 2,
            background: weight && !saving ? T.chrome : T.surface2,
            border: "none",
            color: weight && !saving ? T.void : T.faint,
            fontFamily: bodyFont,
            fontWeight: 600,
            fontSize: 13,
            padding: "11px 0",
            borderRadius: 7,
            cursor: weight && !saving ? "pointer" : "not-allowed",
          }}
        >
          {saving ? "Saving…" : "Save entry"}
        </button>
      </div>
    </div>
  );
}
