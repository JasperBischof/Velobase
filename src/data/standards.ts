// Fixed lists of allowed values. The data files may only use these ids,
// and the same lists feed the wiki page (with description and key dimensions).

export interface Standard {
  id: string;
  label: string;
  /** Short explanation, shown when the entry is opened on the wiki page */
  description?: string;
  /** Key dimensions as label/value pairs, e.g. ["Shell width", "68 mm"] */
  dims?: readonly (readonly [string, string])[];
}

const list = <const T extends readonly Standard[]>(items: T) => items;

// 6806 is the standard bearing for 30 mm spindles
const bearing6806 = "6806 (30 × 42 × 7 mm)";

export const standards = {
  bottom_bracket: list([
    {
      id: "bsa-68",
      label: "BSA 68 mm (threaded)",
      description:
        "Threaded English/BSA shell, the long-standing road standard. The bearings sit in cups screwed onto the outside of the shell; the drive-side cup has a left-hand thread.",
      dims: [
        ["Shell width", "68 mm"],
        ["Shell thread", '1.370" × 24 TPI (≈ 34.8 mm)'],
        [
          "Bearings",
          "External cups; size depends on the crank spindle (24 mm Shimano, 29 mm SRAM DUB)",
        ],
      ],
    },
    {
      id: "t47",
      label: "T47 (threaded, shell width not specified)",
      description:
        "Threaded shell with a large 47 mm thread, so 30 mm spindles fit without press-fit cups. Used when the source does not say which T47 shell width the frame has.",
      dims: [
        ["Shell thread", "M47 × 1.0 mm"],
        ["Shell width", "68 or 85.5 mm (see the other T47 entries)"],
      ],
    },
    {
      id: "t47-68",
      label: "T47 68 mm (threaded)",
      description: "T47 thread on a 68 mm wide shell, with the bearings in external cups like BSA.",
      dims: [
        ["Shell width", "68 mm"],
        ["Shell thread", "M47 × 1.0 mm"],
        ["Bearings", "External cups"],
      ],
    },
    {
      id: "t47-86",
      label: "T47 85.5 mm internal (threaded)",
      description:
        "T47 thread on a wide road shell (T47i). The bearings sit inside the shell, similar to BB86, but threaded instead of pressed in.",
      dims: [
        ["Shell width", "85.5 mm"],
        ["Shell thread", "M47 × 1.0 mm"],
        ["Bearings", "Inside the shell"],
      ],
    },
    {
      id: "bb86",
      label: "BB86 / PF86 (press-fit)",
      description:
        "Shimano press-fit road standard. Cups holding the bearings are pressed into a wide, smooth shell. Common on carbon road frames.",
      dims: [
        ["Shell width", "86.5 mm"],
        ["Shell inner diameter", "41 mm"],
        ["Bearings", "In press-fit cups; for 24 mm (Shimano) or 29 mm (SRAM DUB) spindles"],
      ],
    },
    {
      id: "bb30",
      label: "BB30",
      description:
        "Cannondale standard for 30 mm spindles. The bearings are pressed directly into the shell without cups and held by circlips.",
      dims: [
        ["Shell width", "68 mm"],
        ["Shell inner diameter", "42 mm"],
        ["Bearings", `${bearing6806}, pressed into the shell`],
      ],
    },
    {
      id: "pf30",
      label: "PF30 68 mm (press-fit)",
      description:
        "Press-fit version of BB30: the same bearings, but in cups that are pressed into a larger shell.",
      dims: [
        ["Shell width", "68 mm"],
        ["Shell inner diameter", "46 mm"],
        ["Bearings", `${bearing6806} in press-fit cups`],
      ],
    },
    {
      id: "pf30-83",
      label: "PF30-83 Ai (press-fit, 83 mm shell)",
      description:
        "Cannondale press-fit shell, wider than PF30 to suit the Ai asymmetric rear end. Needs cranks or bottom brackets made for the 83 mm shell.",
      dims: [
        ["Shell width", "83 mm"],
        ["Shell inner diameter", "46 mm"],
        ["Bearings", `${bearing6806} in press-fit cups`],
      ],
    },
    {
      id: "bb386evo",
      label: "BB386EVO (press-fit)",
      description:
        "Wide press-fit shell (FSA) for 30 mm spindles. Same width as BB86, but a larger diameter.",
      dims: [
        ["Shell width", "86.5 mm"],
        ["Shell inner diameter", "46 mm"],
        ["Bearings", `${bearing6806} in press-fit cups`],
      ],
    },
    {
      id: "bbright",
      label: "BBright (press-fit)",
      description:
        "Cervélo standard: like PF30, but the shell is extended by 11 mm on the drive side only, so it is asymmetric.",
      dims: [
        ["Shell width", "79 mm (68 + 11 mm on the drive side)"],
        ["Shell inner diameter", "46 mm (press-fit) or 42 mm (direct fit)"],
        ["Bearings", bearing6806],
      ],
    },
  ]),
  axle: list([
    {
      id: "qr-9x100",
      label: "QR 9×100 mm",
      description:
        "Classic front quick release: a 5 mm skewer through a hollow 9 mm axle, clamped in open dropouts.",
      dims: [
        ["Axle", "9 mm hollow, 5 mm skewer"],
        ["Hub width", "100 mm"],
      ],
    },
    {
      id: "qr-10x130",
      label: "QR 10×130 mm",
      description: "Classic road rear quick release, used on rim-brake road bikes.",
      dims: [
        ["Axle", "10 mm hollow, 5 mm skewer"],
        ["Hub width", "130 mm"],
      ],
    },
    {
      id: "qr-10x135",
      label: "QR 10×135 mm",
      description:
        "Rear quick release with a wider hub, used on early disc road, cyclocross and touring bikes.",
      dims: [
        ["Axle", "10 mm hollow, 5 mm skewer"],
        ["Hub width", "135 mm"],
      ],
    },
    {
      id: "thru-12x100",
      label: "Thru-axle 12×100 mm",
      description:
        "Front thru-axle: a 12 mm axle is screwed through closed dropouts. Thread pitch and length differ between frames, so a replacement axle must match the frame.",
      dims: [
        ["Axle", "12 mm"],
        ["Hub width", "100 mm"],
      ],
    },
    {
      id: "thru-12x142",
      label: "Thru-axle 12×142 mm",
      description:
        "Rear thru-axle of disc road and gravel bikes. The hub's end caps sit in recesses of the dropouts, so the frame measures 135 mm between the dropouts. Thread pitch and length differ between frames.",
      dims: [
        ["Axle", "12 mm"],
        ["Hub width", "142 mm (135 mm between the dropouts)"],
      ],
    },
  ]),
  rear_offset: list([
    {
      id: "none",
      label: "None (symmetric)",
      description: "The rear wheel sits centred between the dropouts. Any standard wheel fits.",
    },
    {
      id: "ai-6mm",
      label: "Ai offset, 6 mm (Cannondale)",
      description:
        "Cannondale Asymmetric Integration: the drivetrain is moved 6 mm outward, so the rear rim must be re-dished 6 mm towards the drive side. A standard wheel only fits after re-dishing.",
      dims: [["Offset", "6 mm to the drive side"]],
    },
  ]),
  brake_mount: list([
    {
      id: "flat-mount",
      label: "Flat Mount",
      description:
        "Shimano disc brake mount for road and gravel. The caliper sits flat on the frame and is bolted from below through the chainstay or fork leg.",
      dims: [["Native rotor", "140 mm; 160 mm with an adapter (forks are often 160 mm native)"]],
    },
    {
      id: "post-mount",
      label: "Post Mount",
      description:
        "Disc mount with two threaded posts; the caliper is bolted on in line with the posts. Common on mountain bikes and older disc road frames.",
      dims: [["Native rotor", "140 or 160 mm, larger with adapters"]],
    },
    {
      id: "rim-caliper",
      label: "Rim brake, single bolt caliper",
      description:
        "Classic road caliper rim brake, mounted with a single bolt through the fork crown and brake bridge.",
    },
    {
      id: "rim-direct-mount",
      label: "Rim brake, direct mount",
      description:
        "Rim brake bolted to two pivots on the frame instead of a single bolt. Stiffer and allows wider tyres; the rear brake often sits under the chainstays.",
    },
  ]),
  steerer: list([
    {
      id: "straight-1-1/8",
      label: 'Straight 1-1/8"',
      description: "Same diameter from top to bottom. Found on older and steel frames.",
      dims: [["Diameter", "28.6 mm"]],
    },
    {
      id: "tapered-1-1/8-1-1/4",
      label: 'Tapered 1-1/8" to 1-1/4"',
      description: "Tapered steerer with a slightly larger diameter at the crown.",
      dims: [
        ["Top", "28.6 mm"],
        ["Bottom", "31.8 mm"],
      ],
    },
    {
      id: "tapered-1-1/8-1-1/2",
      label: 'Tapered 1-1/8" to 1.5"',
      description:
        "The usual steerer of modern road and gravel forks: stiff at the crown, standard size at the stem.",
      dims: [
        ["Top", "28.6 mm"],
        ["Bottom", "38.1 mm"],
      ],
    },
  ]),
  // S.H.I.S. notation: type + bore diameter / steerer diameter at that bearing
  headset: list([
    {
      id: "is41-28.6",
      label: "IS41/28.6",
      description:
        "S.H.I.S. notation: IS = integrated (the bearing sits directly in the frame), 41 = bore in mm, 28.6 = steerer diameter at that bearing. Campagnolo-style upper bearing.",
      dims: [
        ["Frame bore", "41 mm"],
        ["Bearing outer diameter", "41 mm"],
        ["Steerer", "28.6 mm"],
      ],
    },
    {
      id: "is42-28.6",
      label: "IS42/28.6",
      description:
        "Integrated upper bearing in a 42 mm frame bore. The most common upper bearing on carbon road frames.",
      dims: [
        ["Frame bore", "42 mm"],
        ["Bearing", "41.8 × 30.15 mm"],
        ["Steerer", "28.6 mm"],
      ],
    },
    {
      id: "is47-33",
      label: "IS47/33",
      description: 'Integrated lower bearing for forks with a 1-1/4" lower steerer.',
      dims: [
        ["Frame bore", "47 mm"],
        ["Crown race seat", "33 mm"],
      ],
    },
    {
      id: "is52-28.6",
      label: "IS52/28.6",
      description:
        'Integrated upper bearing in a 52 mm bore around a 1-1/8" steerer – the same bore as the lower bearing. Used on frames with cables routed through the headset: the larger bearing leaves room for the lines, a centering ring holds the steerer.',
      dims: [
        ["Frame bore", "52 mm"],
        ["Bearing", "52 × 42 mm (e.g. Acros ICR), with centering ring"],
        ["Steerer", "28.6 mm"],
      ],
    },
    {
      id: "is52-40",
      label: "IS52/40",
      description:
        'Integrated lower bearing for 1.5" tapered forks. The most common lower bearing on modern road and gravel frames.',
      dims: [
        ["Frame bore", "52 mm"],
        ["Bearing", "51.8 × 40 mm"],
        ["Crown race seat", "40 mm"],
      ],
    },
    {
      id: "zs44-28.6",
      label: "ZS44/28.6",
      description:
        "Zero stack: the bearing sits in a cup pressed into the head tube, so almost nothing sticks out of the frame.",
      dims: [
        ["Head tube bore", "44 mm"],
        ["Bearing", "41.8 mm, in a press-fit cup"],
        ["Steerer", "28.6 mm"],
      ],
    },
    {
      id: "zs56-40",
      label: "ZS56/40",
      description: 'Zero-stack lower cup for 1.5" tapered forks, pressed into the head tube.',
      dims: [
        ["Head tube bore", "56 mm"],
        ["Bearing", "51.8 mm, in a press-fit cup"],
        ["Crown race seat", "40 mm"],
      ],
    },
  ]),
  seatpost_shape: list([
    {
      id: "round",
      label: "Round",
      description: "Round seatpost; any post with the right diameter fits.",
      dims: [["Common diameters", "27.2, 30.9, 31.6 mm"]],
    },
    {
      id: "d-shape",
      label: "D-shape",
      description:
        "Aero post with a flat back. Usually frame-specific, so a replacement has to come from the frame maker.",
    },
    {
      id: "aero-proprietary",
      label: "Aero, proprietary",
      description:
        "Aero seatpost made for this frame only. Replacements and setback options come from the frame maker.",
    },
    {
      id: "seat-mast",
      label: "Seat mast with cap",
      description:
        "The seat tube extends above the top tube and is cut to length; a cap with the saddle clamp slides over it. Saddle height can only be adjusted within the cap's range.",
    },
  ]),
  derailleur_hanger: list([
    {
      id: "udh",
      label: "UDH (SRAM Universal Derailleur Hanger)",
      description:
        "SRAM's universal hanger: the same part fits many brands, so replacements are easy to find.",
    },
    {
      id: "proprietary",
      label: "Proprietary",
      description:
        "Frame-specific hanger. Note the part number and keep a spare, since shops rarely stock every model.",
    },
  ]),
  front_derailleur_mount: list([
    {
      id: "braze-on",
      label: "Braze-on",
      description: "A tab on the seat tube that the front derailleur bolts to.",
    },
    {
      id: "braze-on-removable",
      label: "Braze-on, removable (1× possible)",
      description:
        "A braze-on tab that can be unbolted, leaving a clean seat tube for 1× drivetrains.",
    },
    {
      id: "clamp-28.6",
      label: "Clamp 28.6 mm",
      description: "The front derailleur clamps around a round seat tube.",
      dims: [["Seat tube diameter", "28.6 mm"]],
    },
    {
      id: "clamp-31.8",
      label: "Clamp 31.8 mm",
      description: "The front derailleur clamps around a round seat tube.",
      dims: [["Seat tube diameter", "31.8 mm"]],
    },
    {
      id: "clamp-34.9",
      label: "Clamp 34.9 mm",
      description: "The front derailleur clamps around a round seat tube.",
      dims: [["Seat tube diameter", "34.9 mm"]],
    },
    {
      id: "none",
      label: "None (1× only)",
      description: "No front derailleur mount; the frame is for 1× drivetrains only.",
    },
  ]),
  cable_routing: list([
    {
      id: "external",
      label: "External",
      description: "Cables and hoses run along the outside of the frame. Easiest to service.",
    },
    {
      id: "internal",
      label: "Internal",
      description:
        "Cables and hoses run inside the frame but leave it before the cockpit; handlebar and stem are standard parts.",
    },
    {
      id: "fully-integrated",
      label: "Fully integrated",
      description:
        "Cables and hoses run through handlebar, stem and headset into the frame. Clean look, but changing the stem, bar or headset bearings usually means disconnecting the brakes.",
    },
  ]),
} as const;

export type StandardList = keyof typeof standards;

export function standardLabel(list: StandardList, id: string): string {
  return standards[list].find((s) => s.id === id)?.label ?? id;
}
