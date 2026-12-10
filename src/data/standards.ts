// Fixed lists of allowed values. The data files may only use these ids,
// and the same lists will feed the standards page later.

export interface Standard {
  id: string;
  label: string;
}

const list = <const T extends readonly Standard[]>(items: T) => items;

export const standards = {
  bottom_bracket: list([
    { id: "bsa-68", label: "BSA 68 mm (threaded)" },
    { id: "t47", label: "T47 (threaded, shell width not specified)" },
    { id: "t47-68", label: "T47 68 mm (threaded)" },
    { id: "t47-86", label: "T47 85.5 mm internal (threaded)" },
    { id: "bb86", label: "BB86 / PF86 (press-fit)" },
    { id: "bb30", label: "BB30" },
    { id: "pf30", label: "PF30 68 mm (press-fit)" },
    { id: "pf30-83", label: "PF30-83 Ai (press-fit, 83 mm shell)" },
    { id: "bb386evo", label: "BB386EVO (press-fit)" },
    { id: "bbright", label: "BBright (press-fit)" },
  ]),
  axle: list([
    { id: "qr-9x100", label: "QR 9×100 mm" },
    { id: "qr-10x130", label: "QR 10×130 mm" },
    { id: "qr-10x135", label: "QR 10×135 mm" },
    { id: "thru-12x100", label: "Thru-axle 12×100 mm" },
    { id: "thru-12x142", label: "Thru-axle 12×142 mm" },
  ]),
  rear_offset: list([
    { id: "none", label: "None (symmetric)" },
    { id: "ai-6mm", label: "Ai offset, 6 mm (Cannondale)" },
  ]),
  brake_mount: list([
    { id: "flat-mount", label: "Flat Mount" },
    { id: "post-mount", label: "Post Mount" },
    { id: "rim-caliper", label: "Rim brake, single bolt caliper" },
    { id: "rim-direct-mount", label: "Rim brake, direct mount" },
  ]),
  steerer: list([
    { id: "straight-1-1/8", label: 'Straight 1-1/8"' },
    { id: "tapered-1-1/8-1-1/4", label: 'Tapered 1-1/8" to 1-1/4"' },
    { id: "tapered-1-1/8-1-1/2", label: 'Tapered 1-1/8" to 1.5"' },
  ]),
  // S.H.I.S. notation
  headset: list([
    { id: "is41-28.6", label: "IS41/28.6" },
    { id: "is42-28.6", label: "IS42/28.6" },
    { id: "is47-33", label: "IS47/33" },
    { id: "is52-40", label: "IS52/40" },
    { id: "zs44-28.6", label: "ZS44/28.6" },
    { id: "zs56-40", label: "ZS56/40" },
  ]),
  seatpost_shape: list([
    { id: "round", label: "Round" },
    { id: "d-shape", label: "D-shape" },
    { id: "aero-proprietary", label: "Aero, proprietary" },
    { id: "seat-mast", label: "Seat mast with cap" },
  ]),
  derailleur_hanger: list([
    { id: "udh", label: "UDH (SRAM Universal Derailleur Hanger)" },
    { id: "proprietary", label: "Proprietary" },
  ]),
  front_derailleur_mount: list([
    { id: "braze-on", label: "Braze-on" },
    { id: "braze-on-removable", label: "Braze-on, removable (1× possible)" },
    { id: "clamp-28.6", label: "Clamp 28.6 mm" },
    { id: "clamp-31.8", label: "Clamp 31.8 mm" },
    { id: "clamp-34.9", label: "Clamp 34.9 mm" },
    { id: "none", label: "None (1× only)" },
  ]),
  cable_routing: list([
    { id: "external", label: "External" },
    { id: "internal", label: "Internal" },
    { id: "fully-integrated", label: "Fully integrated" },
  ]),
} as const;

export type StandardList = keyof typeof standards;

export function standardLabel(list: StandardList, id: string): string {
  return standards[list].find((s) => s.id === id)?.label ?? id;
}
