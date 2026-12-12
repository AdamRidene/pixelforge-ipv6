# PixelForge IPv6 — Design System

Shared visual and technical contract for the five interactive Rive screens.
The Rive canvas is the arcade HUD; the HTML wrapper carries the French
pedagogy. Nothing in this file is screen-specific.

---

## 1. Canvas

| Rule | Value |
|---|---|
| Artboard size | **960 × 540 px** (16:9) |
| Background | **`#0F172A`** dark slate |
| Origin | `0,0` (default top-left coordinate space) |
| Outer safe area | 32 px |
| Background grid | 40 px cells, 1 px lines, `#334155` at low opacity |

Every screen artboard is authored at exactly 960 × 540. The web wrapper scales
the finished canvas proportionally (`Fit.Contain`); it must never reflow or
resize the internal composition.

---

## 2. Visual style

Clean flat vector arcade/gaming UI:

- **3 px strokes** on every primary outline, connector, node and icon.
  The only exception is the 1 px background grid.
- **Rounded geometry**: circular network nodes, 12 px radius on panels/cards,
  8 px radius on small chips and tags.
- **Subtle glow accents**: one soft, low-opacity halo in the same hue behind an
  active element (roughly 20% opacity). No heavy neon, no multi-layer bloom.
- Flat fills and solid borders carry the hierarchy. No drop shadows, no raster
  textures, no photographic imagery.
- Icons are geometric, drawn on a 24 px grid with 3 px strokes.
- Depth comes from surface value (`#1E293B` over `#0F172A`) and 3 px borders
  (`#334155`), not from gradients or shadows.

---

## 3. Color palette

### Core neutrals

| Token | Hex | RML `colorValue` | Use |
|---|---|---|---|
| Background | `#0F172A` | `FF0F172A` | Artboard fill, empty space |
| Surface | `#1E293B` | `FF1E293B` | Cards, panels, headers |
| Grid | `#334155` | `FF334155` | Grid lines, default borders, dividers |

### Semantic colors

| Token | Hex | RML `colorValue` | Meaning only |
|---|---|---|---|
| Error | `#EF4444` | `FFEF4444` | Errors, NAT Strict, broadcast noise |
| Success | `#22C55E` | `FF22C55E` | IPv6 success, GUA |
| Local Link | `#38BDF8` | `FF38BDF8` | LLA, RS/RA packets |
| Internal Studio | `#A855F7` | `FFA855F7` | ULA, Router R1 |
| Warning | `#F59E0B` | `FFF59E0B` | Warnings, Firewall, DAD probe |

RML colors are **AARRGGBB**, with no `#` and no `0x`.

### Supporting text neutrals

| Token | Hex | RML `colorValue` | Use |
|---|---|---|---|
| Text primary | `#F8FAFC` | `FFF8FAFC` | Main labels and values |
| Text secondary | `#94A3B8` | `FF94A3B8` | Secondary labels, units |

### Color rules

- Semantic colors are reserved: red is never decorative, green never means
  "generic success" outside IPv6/GUA, and so on.
- Tints are the same hue at 15–25% opacity. Never introduce a new hue.
- A screen may use neutral surfaces for most of its area; semantic color is
  reserved for the thing being explained.
- Do not use semantic color as a full-screen background. Full-bleed color is
  limited to small status chips, nodes, packets and 3 px connectors.

---

## 4. Typography and in-canvas copy

- One bundled OFL sans-serif for all canvas text (planned: **Chakra Petch**,
  regular + bold, stored under `fonts/`). No runtime font downloads.
- Type scale: **12 px** tags, **16 px** labels, **24 px** headings,
  **32 px** hero values.
- Labels are uppercase technical tokens. Maximum **12 characters** per label.
- No sentences, articles, prepositions or punctuation inside the canvas.
- Long French explanations, captions, tooltips and the lesson narrative live
  in the HTML wrapper outside the canvas.

Approved examples:

`PC-J1` · `PC-J2` · `R1` · `FW` · `NAT` · `SRV` · `LLA` · `ULA` · `GUA` ·
`RS` · `RA` · `DAD` · `OK` · `FAIL` · `STRICT` · `OPEN`

Use short device names consistently: `PC-J1`, `PC-J2`, `R1`, `FW`, `SRV`.

---

## 5. Shared visual primitives

| Element | Rule |
|---|---|
| Panel / card | `#1E293B` fill, 3 px `#334155` border, 12 px radius, 24 px padding |
| Network node | Circle or rounded square, 48–64 px, 3 px semantic stroke, short label |
| Packet | Small rounded rect, semantic stroke, 20% semantic fill, label `RS`, `RA` or `DAD` |
| Link / connector | 3 px line; solid for physical links, dashed for logical or probe paths |
| Status chip | 8 px radius, 3 px semantic border, 12 px uppercase label |
| Button / toggle | Minimum 44 px height, 12 px radius, 3 px border, active fill at 20% |
| Focus / active | One low-opacity halo plus a 3 px border; never a glow-only state |

Network nodes are the primary focus. Panels group context; packets and
connectors show movement. Keep one dominant focal element per screen.

---

## 6. State machine contract

**Every compiled `.riv` file MUST expose a single State Machine named
`SM_Main` on its main artboard.**

Implementation rules:

1. Each screen artboard declares exactly one `<StateMachine name="SM_Main">`.
2. The artboard's `defaultStateMachineId` points at that state machine, so it
   starts automatically.
3. The web runtime must request `stateMachines: "SM_Main"` and the matching
   artboard name.
4. Do not add a second state machine to a screen artboard. Independent
   behaviours (hover, selection, pulse) are separate **layers** inside
   `SM_Main`; layers run simultaneously.
5. If the project is ever split into multiple `.riv` files, every file follows
   the same rule: one `SM_Main` on its main artboard.
6. Every layer needs an `EntryState` with a transition into its first state.
   `AnyState` and `ExitState` are added by the build when omitted.
7. Pointer listeners must target a filled shape. The artboard itself does not
   receive pointer input; a full-canvas background shape is the hit area for
   screen-wide gestures.

Schematic (ids omitted):

```xml
<Artboard width="960" height="540" name="Screen" defaultStateMachineId="...">
    <LayoutComponentStyle name="Screen Style"/>
    <Fill name="Background">
        <SolidColor colorValue="FF0F172A"/>
    </Fill>

    <StateMachine name="SM_Main">
        <StateMachineLayer name="Main">
            <EntryState>
                <StateTransition stateToId="..."/>
            </EntryState>
            <AnimationState animationId="..." id="..."/>
        </StateMachineLayer>
    </StateMachine>

    <LinearAnimation name="Idle" duration="120"/>
</Artboard>
```

---

## 7. Definition of done (per screen)

- 960 × 540 artboard, `#0F172A` background, 32 px safe area.
- Only the palette above; semantic colors used for their assigned meaning.
- 3 px primary strokes, rounded nodes, subtle single halo at most.
- Labels ≤ 12 characters, no French prose inside the canvas.
- Exactly one `SM_Main`, wired as the artboard default state machine.
- `rive . --verify` reports 0 errors.
- A headless screenshot at `--advance=1` has been rendered and visually checked.
- Interaction states are exercised with `--pointer`/`--advance` captures, not
  only inspected statically.
