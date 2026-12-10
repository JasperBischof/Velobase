import type { StandardList } from "./standards.ts";

// Registry of all data points on a frame page. It drives both the schema
// check of the data files and the order/labels on the page.

export type FieldKind =
  | { type: "mm" }
  | { type: "teeth" }
  | { type: "text" }
  | { type: "mounts" }
  | { type: "standard"; list: StandardList };

export interface Field {
  key: string;
  label: string;
  kind: FieldKind;
}

export interface FieldGroup {
  title: string;
  fields: Field[];
}

const mm = { type: "mm" } as const;
const std = (list: StandardList) => ({ type: "standard", list }) as const;

export const fieldGroups: FieldGroup[] = [
  {
    title: "Wheels & brakes",
    fields: [
      { key: "tire_clearance", label: "Tire clearance", kind: mm },
      { key: "front_axle", label: "Front axle", kind: std("axle") },
      { key: "rear_axle", label: "Rear axle", kind: std("axle") },
      { key: "rear_offset", label: "Rear offset", kind: std("rear_offset") },
      { key: "brake_mount", label: "Brake mount", kind: std("brake_mount") },
      { key: "rotor_max_front", label: "Max. rotor front", kind: mm },
      { key: "rotor_max_rear", label: "Max. rotor rear", kind: mm },
    ],
  },
  {
    title: "Drivetrain",
    fields: [
      { key: "bottom_bracket", label: "Bottom bracket", kind: std("bottom_bracket") },
      { key: "chainline", label: "Chainline", kind: mm },
      {
        key: "front_derailleur_mount",
        label: "Front derailleur mount",
        kind: std("front_derailleur_mount"),
      },
      { key: "max_chainring", label: "Max. chainring", kind: { type: "teeth" } },
      { key: "derailleur_hanger", label: "Derailleur hanger", kind: std("derailleur_hanger") },
      { key: "derailleur_hanger_part", label: "Hanger part no.", kind: { type: "text" } },
    ],
  },
  {
    title: "Front end",
    fields: [
      { key: "steerer", label: "Steerer", kind: std("steerer") },
      { key: "headset_upper", label: "Headset upper", kind: std("headset") },
      { key: "headset_lower", label: "Headset lower", kind: std("headset") },
    ],
  },
  {
    title: "Seatpost",
    fields: [
      { key: "seatpost_shape", label: "Shape", kind: std("seatpost_shape") },
      { key: "seatpost_diameter", label: "Diameter", kind: mm },
      { key: "seatpost_model", label: "Seatpost", kind: { type: "text" } },
      { key: "seatpost_offset", label: "Setback", kind: mm },
    ],
  },
  {
    title: "Routing & mounts",
    fields: [
      { key: "cable_routing", label: "Cable routing", kind: std("cable_routing") },
      { key: "mounts", label: "Mounts", kind: { type: "mounts" } },
    ],
  },
];

export const fields: Field[] = fieldGroups.flatMap((g) => g.fields);

export interface GeometryField {
  key: string;
  label: string;
  unit: "mm" | "°";
}

export const geometryFields: GeometryField[] = [
  { key: "stack", label: "Stack", unit: "mm" },
  { key: "reach", label: "Reach", unit: "mm" },
  { key: "top_tube", label: "Top tube (horizontal)", unit: "mm" },
  { key: "seat_tube", label: "Seat tube", unit: "mm" },
  { key: "head_tube", label: "Head tube", unit: "mm" },
  { key: "head_angle", label: "Head angle", unit: "°" },
  { key: "seat_angle", label: "Seat angle", unit: "°" },
  { key: "chainstay", label: "Chainstay", unit: "mm" },
  { key: "bb_drop", label: "BB drop", unit: "mm" },
  { key: "bb_height", label: "BB height", unit: "mm" },
  { key: "wheelbase", label: "Wheelbase", unit: "mm" },
  { key: "front_center", label: "Front center", unit: "mm" },
  { key: "fork_offset", label: "Fork offset", unit: "mm" },
  { key: "trail", label: "Trail", unit: "mm" },
  { key: "standover", label: "Standover", unit: "mm" },
];
