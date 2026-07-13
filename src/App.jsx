import React, { useEffect, useMemo, useState, useCallback } from "react";
import { supabase } from "./supabaseClient.js";
import { T, bodyFont, MEASUREMENTS } from "./theme.js";
import LoginScreen from "./components/LoginScreen.jsx";
import Dashboard from "./components/Dashboard.jsx";
import EntryForm from "./components/EntryForm.jsx";
import DetailModal from "./components/DetailModal.jsx";
import SettingsForm from "./components/SettingsForm.jsx";

function formatShortDate(iso) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function genBmi(weightKg, heightCm) {
  if (!weightKg || !heightCm) return null;
  const heightM = heightCm / 100;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
}

// Turns per-user entry rows into one merged, date-sorted array for recharts:
// [{ date, dateLabel, u1: 78.2, u1_bmi: 24.1, u1_status: 'bulk', u1_photo: true, ... }, ...]
function buildChartData(profiles, entries) {
  const dates = [...new Set(entries.map((e) => e.entry_date))].sort();
  return dates.map((date) => {
    const row = { date, dateLabel: formatShortDate(date) };
    entries
      .filter((e) => e.entry_date === date)
      .forEach((e) => {
        const profile = profiles.find((p) => p.id === e.user_id);
        row[e.user_id] = e.weight_kg;
        row[`${e.user_id}_bmi`] = genBmi(e.weight_kg, profile?.height_cm);
        MEASUREMENTS.forEach((m) => {
          row[`${e.user_id}_${m.key}`] = e[m.column];
        });
        row[`${e.user_id}_status`] = e.status;
        row[`${e.user_id}_photo`] = !!e.photo_url;
        row[`${e.user_id}_photo_url`] = e.photo_url || null;
        row[`${e.user_id}_note`] = e.note;
      });
    return row;
  });
}

export default function App() {
  const [session, setSession] = useState(undefined); // undefined = loading, null = signed out
  const [profiles, setProfiles] = useState([]);
  const [entries, setEntries] = useState([]);
  const [screen, setScreen] = useState("dashboard");
  const [activePoint, setActivePoint] = useState(null);
  const [selected, setSelected] = useState(new Set());
  const [metric, setMetric] = useState("weight");
  const [measurementKey, setMeasurementKey] = useState(MEASUREMENTS[0].key);

  const myProfile = useMemo(
    () => profiles.find((p) => p.id === session?.user?.id) || null,
    [profiles, session]
  );

  const loadData = useCallback(async () => {
    const [{ data: profileRows }, { data: entryRows }] = await Promise.all([
      supabase.from("profiles").select("*"),
      supabase.from("entries").select("*").order("entry_date", { ascending: true }),
    ]);
    setProfiles(profileRows || []);
    setEntries(entryRows || []);
    setSelected((prev) => (prev.size ? prev : new Set((profileRows || []).map((p) => p.id))));
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) return;
    loadData();

    // Live updates: whenever anyone in the group logs an entry, everyone's
    // graph refreshes without needing to reload the page.
    const channel = supabase
      .channel("entries-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "entries" }, loadData)
      .on("postgres_changes", { event: "*", schema: "public", table: "profiles" }, loadData)
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [session, loadData]);

  const toggleUser = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next.size === 0 ? prev : next;
    });
  };

  const signInWithDiscord = () => {
    supabase.auth.signInWithOAuth({
      provider: "discord",
      options: { redirectTo: window.location.href },
    });
  };

  const signOut = () => supabase.auth.signOut();

  async function saveProfile(fields) {
    await supabase.from("profiles").update(fields).eq("id", session.user.id);
    setScreen("dashboard");
  }

  async function saveEntry({ date, weight, status, note, measurements, photoFile }) {
    let photo_url = null;
    if (photoFile) {
      const path = `${session.user.id}/${date}-${Date.now()}-${photoFile.name}`;
      const { error: uploadError } = await supabase.storage
        .from("progress-photos")
        .upload(path, photoFile);
      if (!uploadError) {
        const { data } = supabase.storage.from("progress-photos").getPublicUrl(path);
        photo_url = data.publicUrl;
      }
    }

    const row = {
      user_id: session.user.id,
      entry_date: date,
      weight_kg: weight,
      status,
      note: note || null,
    };
    MEASUREMENTS.forEach((m) => {
      if (measurements[m.key]) row[m.column] = measurements[m.key];
    });
    if (photo_url) row.photo_url = photo_url;

    // Also keep the profile's current status in sync so the filter chip
    // badge reflects it even before their next log.
    await supabase.from("profiles").update({ status }).eq("id", session.user.id);
    await supabase.from("entries").upsert(row, { onConflict: "user_id,entry_date" });

    setScreen("dashboard");
  }

  const activeUser = activePoint && profiles.find((p) => p.id === activePoint.userId);
  const chartData = useMemo(() => buildChartData(profiles, entries), [profiles, entries]);
  const needsOnboarding = !!myProfile && myProfile.height_cm == null;

  if (session === undefined) {
    return <div style={{ background: T.void, minHeight: "100vh" }} />; // brief loading blank
  }

  return (
    <div className="tbr-shell" style={{ background: T.void, color: T.text, fontFamily: bodyFont, position: "relative" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=IBM+Plex+Mono:wght@400;500&family=Inter:wght@400;500;600&display=swap');
        * { box-sizing: border-box; }
        .tbr-shell { min-height: 100vh; }
        .tbr-shell { min-height: 100dvh; }
        .tbr-login { height: 100vh; }
        .tbr-login { height: 100dvh; }
      `}</style>

      {!session ? (
        <LoginScreen onLogin={signInWithDiscord} />
      ) : needsOnboarding ? (
        <SettingsForm mode="onboarding" myProfile={myProfile} onSave={saveProfile} />
      ) : screen === "entry" ? (
        <EntryForm
          myProfile={myProfile}
          onCancel={() => setScreen("dashboard")}
          onSave={saveEntry}
        />
      ) : screen === "settings" ? (
        <SettingsForm mode="edit" myProfile={myProfile} onSave={saveProfile} onCancel={() => setScreen("dashboard")} />
      ) : (
        <Dashboard
          profiles={profiles}
          data={chartData}
          selected={selected}
          toggleUser={toggleUser}
          metric={metric}
          setMetric={setMetric}
          measurementKey={measurementKey}
          setMeasurementKey={setMeasurementKey}
          setActivePoint={setActivePoint}
          onLogToday={() => setScreen("entry")}
          onOpenSettings={() => setScreen("settings")}
          onSignOut={signOut}
          myProfile={myProfile}
        />
      )}

      {activePoint && activeUser && (
        <DetailModal point={activePoint} user={activeUser} onClose={() => setActivePoint(null)} />
      )}
    </div>
  );
}
