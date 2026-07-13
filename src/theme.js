export const T = {
  void: "#101114",
  surface: "#1b1d22",
  surface2: "#24272e",
  hair: "#32353c",
  text: "#f0f1ef",
  muted: "#9195a0",
  faint: "#5c606a",
  chrome: "#6b93c9",
  bulk: "#3ecf6e",
  cut: "#f0475c",
  maintain: "#f0c23e",
};

export const displayFont = "'Space Grotesk', 'Arial Narrow', sans-serif";
export const monoFont = "'IBM Plex Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace";
export const bodyFont = "'Inter', ui-sans-serif, system-ui, sans-serif";

export const STATUS_COLOR = { bulk: T.bulk, cut: T.cut, maintain: T.maintain };
export const STATUS_LABEL = { bulk: "Bulk", cut: "Cut", maintain: "Maintain" };

// Column names in the `entries` table for each measurement, keyed by the
// same short key used throughout the UI.
export const MEASUREMENTS = [
  { key: "chest", label: "Chest", column: "chest_cm" },
  { key: "shoulder", label: "Shoulder", column: "shoulder_cm" },
  { key: "waist", label: "Waist", column: "waist_cm" },
  { key: "leftArm", label: "Left arm", column: "left_arm_cm" },
  { key: "rightArm", label: "Right arm", column: "right_arm_cm" },
  { key: "leftThigh", label: "Left thigh", column: "left_thigh_cm" },
  { key: "rightThigh", label: "Right thigh", column: "right_thigh_cm" },
];

// A rotating palette offered when someone hasn't picked a line color yet.
export const COLOR_CHOICES = [
  "#e8734a", "#4fb0c6", "#b98af0", "#6fd08c", "#f2789f", "#f0c14b", "#7d92f5", "#d9d9d9",
];
