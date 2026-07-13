import React from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceArea } from "recharts";
import { LogOut, Settings, Camera } from "lucide-react";
import { T, displayFont, monoFont, bodyFont, STATUS_COLOR, MEASUREMENTS, COLOR_CHOICES } from "../theme.js";

// Standard BMI category ranges, shown as a soft background tint only —
// deliberately unlabeled since BMI is a rough proxy, not a real diagnosis.
// Colors are kept distinct from the bulk/cut/maintain status ring palette
// used on the same chart, to avoid the two meanings blurring together.
const BMI_BANDS = [
  { y1: 0, y2: 18.5, color: "#5b8def" },   // underweight
  { y1: 18.5, y2: 25, color: "#4fd18f" },  // normal
  { y1: 25, y2: 30, color: "#f2b84b" },    // overweight
  { y1: 30, y2: 60, color: "#f2665c" },    // obese
];

function CollarDot({ cx, cy, payload, dataKey, userColor, onSelect, userId, unit, valueLabel }) {
  if (cx == null || cy == null || payload[dataKey] == null) return null;
  const status = payload[`${userId}_status`];
  const ringColor = STATUS_COLOR[status] || T.faint;
  return (
    <g
      style={{ cursor: "pointer" }}
      onClick={() =>
        onSelect({
          userId,
          week: payload.dateLabel,
          value: payload[dataKey],
          unit,
          valueLabel,
          status,
          photo: payload[`${userId}_photo`],
          photoUrl: payload[`${userId}_photo_url`],
          note: payload[`${userId}_note`],
        })
      }
    >
      <circle cx={cx} cy={cy} r={7} fill={T.void} stroke={ringColor} strokeWidth={2.5} />
      <circle cx={cx} cy={cy} r={3.2} fill={userColor} />
      {payload[`${userId}_photo`] && (
        <>
          <circle cx={cx + 7} cy={cy - 7} r={5.5} fill={T.surface} stroke={T.hair} strokeWidth={1} />
          <Camera x={cx + 3} y={cy - 11} width={8} height={8} color={T.chrome} strokeWidth={2.5} />
        </>
      )}
    </g>
  );
}

export default function Dashboard({
  profiles,
  data,
  selected,
  toggleUser,
  metric,
  setMetric,
  measurementKey,
  setMeasurementKey,
  setActivePoint,
  onLogToday,
  onOpenSettings,
  onSignOut,
  myProfile,
}) {
  const dataKeyFor = (p) => (metric === "weight" ? p.id : metric === "bmi" ? `${p.id}_bmi` : `${p.id}_${measurementKey}`);
  const unit = metric === "weight" ? "kg" : metric === "bmi" ? "" : "cm";
  const valueLabel =
    metric === "weight" ? "Weight" : metric === "bmi" ? "BMI" : MEASUREMENTS.find((m) => m.key === measurementKey)?.label;

  const colorFor = (p, i) => p.line_color || COLOR_CHOICES[i % COLOR_CHOICES.length];

  return (
    <div
      style={{
        padding: "22px 20px 32px",
        paddingTop: "calc(env(safe-area-inset-top, 0px) + 22px)",
        maxWidth: 720,
        margin: "0 auto",
      }}
    >
      {/* Top bar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 10 }}>
        <div style={{ fontFamily: displayFont, fontWeight: 700, fontSize: 20, letterSpacing: "-0.01em" }}>
          <span style={{ color: T.chrome }}>T</span>B<span style={{ color: T.chrome }}>R</span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={onLogToday}
            style={{
              background: T.chrome,
              border: "none",
              color: T.void,
              fontFamily: bodyFont,
              fontWeight: 600,
              fontSize: 12.5,
              padding: "8px 14px",
              borderRadius: 7,
              cursor: "pointer",
            }}
          >
            + Log today
          </button>
          <button
            onClick={onOpenSettings}
            title="Settings"
            style={{
              background: "transparent",
              border: `1px solid ${T.hair}`,
              color: T.faint,
              padding: "8px 10px",
              borderRadius: 7,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
            }}
          >
            <Settings size={15} />
          </button>
          <button
            onClick={onSignOut}
            title="Sign out"
            style={{
              background: "transparent",
              border: `1px solid ${T.hair}`,
              color: T.faint,
              padding: "8px 10px",
              borderRadius: 7,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
            }}
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>

      {/* Metric tabs */}
      <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
        {["weight", "bmi", "measurements"].map((m) => (
          <button
            key={m}
            onClick={() => setMetric(m)}
            style={{
              background: metric === m ? T.surface2 : "transparent",
              border: `1px solid ${metric === m ? T.hair : "transparent"}`,
              color: metric === m ? T.text : T.faint,
              fontFamily: bodyFont,
              fontSize: 12.5,
              fontWeight: 500,
              padding: "6px 13px",
              borderRadius: 6,
              cursor: "pointer",
              textTransform: "capitalize",
            }}
          >
            {m === "bmi" ? "BMI" : m}
          </button>
        ))}
        {metric === "measurements" && (
          <select
            value={measurementKey}
            onChange={(e) => setMeasurementKey(e.target.value)}
            style={{
              marginLeft: 4,
              background: T.surface2,
              border: `1px solid ${T.hair}`,
              color: T.text,
              fontFamily: bodyFont,
              fontSize: 16,
              borderRadius: 6,
              padding: "6px 10px",
              cursor: "pointer",
            }}
          >
            {MEASUREMENTS.map((m) => (
              <option key={m.key} value={m.key}>
                {m.label}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Chart */}
      <div style={{ background: T.surface, border: `1px solid ${T.hair}`, borderRadius: 10, padding: "18px 8px 6px" }}>
        {data.length === 0 ? (
          <div style={{ height: 280, display: "flex", alignItems: "center", justifyContent: "center", color: T.faint, fontSize: 13 }}>
            No entries yet — be the first to log today
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={data} margin={{ top: 6, right: 20, left: -14, bottom: 0 }}>
              <CartesianGrid stroke={T.hair} strokeDasharray="2 4" vertical={false} />
              {metric === "bmi" &&
                BMI_BANDS.map((b, i) => (
                  <ReferenceArea key={i} y1={b.y1} y2={b.y2} fill={b.color} fillOpacity={0.09} stroke="none" ifOverflow="hidden" />
                ))}
              <XAxis dataKey="dateLabel" tick={{ fill: T.faint, fontSize: 11.5, fontFamily: monoFont }} axisLine={{ stroke: T.hair }} tickLine={false} />
              <YAxis tick={{ fill: T.faint, fontSize: 11.5, fontFamily: monoFont }} axisLine={false} tickLine={false} width={34} domain={["auto", "auto"]} />
              <Tooltip
                contentStyle={{ background: T.surface2, border: `1px solid ${T.hair}`, borderRadius: 8, fontFamily: bodyFont, fontSize: 12.5 }}
                labelStyle={{ color: T.muted }}
              />
              {profiles
                .filter((p) => selected.has(p.id))
                .map((p, i) => (
                  <Line
                    key={`${p.id}-${metric}-${measurementKey}`}
                    type="monotone"
                    dataKey={dataKeyFor(p)}
                    name={p.discord_username || "Member"}
                    stroke={colorFor(p, i)}
                    strokeWidth={2}
                    dot={(props) => (
                      <CollarDot
                        {...props}
                        userColor={colorFor(p, i)}
                        userId={p.id}
                        unit={unit}
                        valueLabel={valueLabel}
                        onSelect={setActivePoint}
                      />
                    )}
                    activeDot={false}
                    connectNulls
                    isAnimationActive={false}
                  />
                ))}
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Filter chips */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
        {profiles.map((p, i) => {
          const on = selected.has(p.id);
          const color = colorFor(p, i);
          return (
            <button
              key={p.id}
              onClick={() => toggleUser(p.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 7,
                background: on ? T.surface2 : "transparent",
                border: `1px solid ${on ? color : T.hair}`,
                opacity: on ? 1 : 0.45,
                borderRadius: 20,
                padding: "5px 12px 5px 5px",
                cursor: "pointer",
              }}
            >
              {p.avatar_url ? (
                <img src={p.avatar_url} alt="" style={{ width: 22, height: 22, borderRadius: "50%", objectFit: "cover" }} />
              ) : (
                <span
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: "50%",
                    background: color,
                    color: T.void,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: displayFont,
                    fontWeight: 700,
                    fontSize: 11,
                  }}
                >
                  {(p.discord_username || "?")[0].toUpperCase()}
                </span>
              )}
              <span style={{ fontSize: 12.5, color: T.text }}>{p.discord_username || "Member"}</span>
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: STATUS_COLOR[p.status] || T.faint }} />
            </button>
          );
        })}
      </div>

      {/* Photo feed */}
      <PhotoFeed profiles={profiles} data={data} />
    </div>
  );
}

function PhotoFeed({ profiles, data }) {
  const photoEntries = [];
  data.forEach((row) => {
    profiles.forEach((p) => {
      if (row[`${p.id}_photo`]) {
        photoEntries.push({ profile: p, dateLabel: row.dateLabel, photoUrl: row[`${p.id}_photo_url`] });
      }
    });
  });
  const recent = photoEntries.slice(-8).reverse();

  if (recent.length === 0) return null;

  return (
    <div style={{ marginTop: 22 }}>
      <div style={{ fontSize: 12, color: T.muted, marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.06em" }}>
        Recent photos
      </div>
      <div style={{ display: "flex", gap: 14, overflowX: "auto", paddingBottom: 6 }}>
        {recent.map((r, i) => (
          <div
            key={i}
            style={{
              minWidth: 108,
              background: T.surface2,
              border: `1px solid ${T.hair}`,
              borderRadius: 8,
              padding: 8,
              transform: `rotate(${i % 2 === 0 ? -2 : 2}deg)`,
            }}
          >
            <div style={{ height: 92, borderRadius: 5, overflow: "hidden", background: T.void }}>
              {r.photoUrl && (
                <img src={r.photoUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              )}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 7 }}>
              <span style={{ fontSize: 11, color: T.muted, fontFamily: monoFont }}>
                {r.profile.discord_username} · {r.dateLabel}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
