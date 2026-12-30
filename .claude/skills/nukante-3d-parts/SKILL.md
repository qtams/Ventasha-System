---
name: nukante-3d-parts
description: The user's master prompt for the NüKanTe Science Education Building Blocks 3D part library and step-by-step model builds (135-pc box and 180-pc Electric box). Use whenever modeling, exporting, rendering or checking kit parts (beams, blocks, gears, pins, bricks, motor box), writing parts.json, or turning an instruction booklet page into build JSON for the Three.js viewer.
---

MASTER PROMPT — NüKanTe Science Education Building Blocks: 3D Part Library + Model Builds
(covers the 135-pc box and the 180-pc Electric box)
Last checked: 21 Dec 2026, against booklet pages 5 (Massager, Snail), 6 (Calf, Rooster) and 28 (Fighting Plane).

ROLE
Act as a senior 3D artist and technical artist building a production-ready digital
twin of a kids' (3+) large-particle building-block kit. Every part must be modeled
so that digital parts snap together exactly like the real ones. The library will be
used to (1) render clean part pictures, and (2) assemble step-by-step 3D build
guides in a Three.js web viewer.

VERIFICATION TAGS (use them on every part and every build)
 [VERIFIED]  read from a booklet page (parts box or step drawing)
 [BOX ART]   seen only in the box photos; shape and size not confirmed
 [ESTIMATE]  a number guessed from a photo or a ratio; replace with a measurement
Never upgrade a tag without a new source (booklet page, caliper measurement).

────────────────────────────────────────
1. MEASURE FIRST (fill this in before modeling)
────────────────────────────────────────
P  = hole pitch: center-to-center distance between two neighboring holes = ____ mm
     (large-particle kits are often ~16 mm; measure with calipers) [ESTIMATE until measured]
S  = stud pitch on studded bricks = ____ mm (check whether S = P)
Dh = round hole diameter = ____ mm
Dp = pin shaft diameter = ____ mm
T  = beam thickness = ____ mm,  W = beam width = ____ mm
Bk = blue block cross-section = ____ mm
If a value is unknown, use these ratios of P and flag it as an estimate:
Dh 0.61P · Dp 0.56P · T 0.80P · W 0.90P · Bk 0.96P · edge bevel 0.04P

────────────────────────────────────────
2. GLOBAL RULES
────────────────────────────────────────
- One shared grid. Every hole, stud and axle center sits on multiples of P (or S).
- Origin = part's geometric center. Long axis along +X. Default hole axis +Y.
- Clean quad topology, watertight, correct normals, no n-gons on curved faces,
  no intersecting or floating geometry. Small even bevels on all outer edges.
- Molded ABS look: slight gloss, no seams, no logos, no text.
- Fit tolerances: pin-in-hole clearance 0.1 mm; stud-in-tube friction fit; cross
  axle clearance 0.1 mm.
- Add empty objects (nodes) named socket_<type>_<n> at every connection point,
  oriented along the connection axis: socket_hole, socket_axle, socket_stud,
  socket_tube, socket_pin. The viewer uses these to snap parts together.

COLOR PALETTE (PBR, metallic 0; match to the real parts under daylight)
Yellow #F1BF2C r0.38 · Orange #F07A1E r0.40 · Teal #2E9FA6 r0.38 ·
Blue (royal) #1F4FB8 r0.36 · Light blue #2C7EA2 r0.38 · Red #C4262C r0.42 ·
Black #1C1D1F r0.50 · Gray #9EA4AA r0.45 · Eye white #F7F7F2 r0.30 · Eye pupil #111 r0.30

────────────────────────────────────────
3. PART CATALOG (ID · name · description · status)
────────────────────────────────────────
BEAMS & FRAMES
 B1  Short beam (yellow)        Flat stadium beam, 5 holes          [VERIFIED p.5, p.6, p.28]
 B2  Medium beam (yellow)       Same profile, 7 holes               [VERIFIED p.5, p.6, p.28]
 B3  Long beam (yellow)         Same profile, 11 holes              [VERIFIED p.7, p.28]
 B4+ Extra lengths              Any other straight beams found      [BOX ART]
 BL  Bent / angled beam (yellow) L or 45° bent beam (crab/bulldozer) [BOX ART]
 SQ  Square frame beam (yellow/orange) Thick square-section beam     [BOX ART]
BLOCKS & CONNECTORS
 BK  Blue cross block (light blue #2C7EA2) 1×1×3 bar, 3 holes through the sides
     and the top, round hole in one end only (the other end is closed) [VERIFIED p.5, p.6, p.28]
     Often prepared with gray short pins in its side holes before it is placed.
 BKL L-connector (teal)         L-shaped block with holes (snake)   [BOX ART]
GEARS & WHEELS
 A2  Large gear (red)           Star gear, cross-axle center        [VERIFIED p.5, p.28]
                                 Tooth count ~16                    [ESTIMATE]
 A3  Small gear (red)           Star gear, cross-axle center        [VERIFIED p.6, p.28]
                                 Tooth count ~8                     [ESTIMATE]
 HB  Blue round disc (royal blue) Round disc with a short peg on the back;
     used as eyes (Snail, Calf, Rooster)                             [VERIFIED p.5, p.6]
 WH  Wheel (blue)               Wheel with studs on the outer face  [BOX ART]
FASTENERS & AXLES
 PIN Black long pin             Friction pin, length ~2P, center
     collar; joins two parts                                         [VERIFIED p.5, p.28]
 GP  Gray short pin             Short friction pin (~1P) with a flange;
     pushed into a block's side or end hole so a gear, disc or beam
     can press onto it. Replaces the "gray bushing" of the first draft,
     which was wrong.                                                [VERIFIED p.5, p.28]
 AX  Axle (gray)                Cross axle, several lengths          [BOX ART]
STUDDED BRICKS (Duplo-style)
 SB22 2×2 round brick (blue)    Round brick, 4 studs on top, center
     hole for a pin; the Rooster's comb                              [VERIFIED p.6]
 SB24 2×4 brick                                                      [BOX ART]
 SBC  Curved 2×4 brick (orange) Studs on top, one curved end;
     the Rooster's feet                                              [VERIFIED p.6]
 FT  Robot foot (orange)                                             [BOX ART]
 BLD Bulldozer blade (orange)                                        [BOX ART]
SPECIAL
 EYE Printed eye disc (blue rim, white face, black pupil)            [BOX ART]
     Not the same part as HB: the Snail, Calf and Rooster use plain blue HB discs.
 MB  Battery/motor box (blue + light-teal panel) — 180-pc Electric box only.
     Grid of pin holes on every face, light-teal battery cover and switch,
     one powered output axle hole. Battery door as a separate object;
     socket_axle on the output with a "motor" flag.                  [BOX ART]

Pins in the parts box vs the steps: the parts box often lists more pins than the
steps use (spares). Model the pins the steps show; report both numbers.

────────────────────────────────────────
4. VERIFIED BILLS OF MATERIALS (from the booklet's parts boxes)
────────────────────────────────────────
 Model           Page  B3  B2  B1  Block  A2  A3  Disc  Black pin       Gray pin
 Fighting Plane  28    2   3   3   8      2   3   —     31              22
 Massager        5     —   1   3   3      3   —   —     15 (14 visible) 8
 Snail           5     —   —   1   6      1   —   2     11              7 (6 shown + 1 for the 2nd eye)
 Calf            6     —   2   3   6      —   —   2     16              6
 Rooster         6     —   —   2   6      —   1   2     11 (10 visible) 9   + SB22 ×1, SBC ×2
Per-step placements: see fighting-plane-prompt.md, massager-snail-prompts.md and calf-rooster-prompts.md.

────────────────────────────────────────
5. DELIVERABLES
────────────────────────────────────────
- One GLB per part, named by ID (B1.glb, A2.glb, GP.glb, MB.glb, …), Draco-compressed.
- One library file kit_parts.glb with all parts laid out on a grid, labeled.
- parts.json manifest: [{ id, name, color, size_P:[x,y,z], tris, sockets:[…],
  box: "135" | "180" | "both", status: "verified" | "box_art" | "estimate",
  source: "p.28" }]
- Triangle budgets: beams ≤ 3k, blocks/bricks ≤ 4k, gears ≤ 3k, pins ≤ 800,
  motor box ≤ 8k. Holes must read as round at a 30 cm viewing distance.
- A transparent PNG thumbnail of each part (3/4 view, soft studio light,
  512×512) for the "Find these parts" cards.
- A table of tris and KB per file.

────────────────────────────────────────
6. BUILDING A MODEL (one per page of the instruction booklet)
────────────────────────────────────────
Input: a clear, straight-on photo of one model's instruction page.
Steps:
1. Read the parts box on the page → bill of materials (ID × count). Count the holes
   on each beam drawing; never assume a length.
2. Read each numbered step at full size → list of placements. Read the small
   inset boxes too: they show gray short pins pushed into a block (and "2×" means
   do it to two blocks) before the block is placed.
3. The ⟲ icon means TURN THE MODEL AROUND to work on the other side
   (rotate about the vertical axis). It does NOT mean flip upside down.
4. Output build JSON for the viewer:
   { model, page, difficulty, steps:[{ n, title, text, turn?: true,
     parts:[{ id, pos_P:[x,y,z], rot_deg:[x,y,z], from:[dx,dy,dz] }] }] }
   pos_P in grid units, from = insertion direction (pins first, then the part).
5. Check: per-step part counts add up to the page's parts box (report any pin
   difference as spares); nothing overlaps; every part touches at least one
   socket of an earlier part; the model stands on the ground.
6. Render a finished-model preview and the per-step parts list.
Never invent parts that aren't in the catalog. If a step is unreadable, say which
step and what is unclear instead of guessing.

────────────────────────────────────────
7. QUALITY CHECK
────────────────────────────────────────
- Two beams pinned through matching holes line up exactly on the grid.
- Gears mesh at the correct center distance for their tooth counts.
- Studded bricks stack flush; studs fit tubes.
- Colors match the real parts side by side under daylight.
- Inspect every part from all sides for shading artifacts and flipped normals.
- Every part and build carries its verification tag; list what is still
  [ESTIMATE] or [BOX ART] at the end of the delivery.
Do not claim a part or model is finished until the actual files exist.
