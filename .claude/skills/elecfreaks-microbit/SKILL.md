---
name: elecfreaks-microbit
description: The ELECFREAKS micro:bit activities SPRYtech teaches, from the Ring:bit Bricks Pack (EF08217/EF08218) and the Wonder Building Kit (EF08239, Wukong board, 48 cases), with the parts, build steps, wiring and MakeCode program of each case. Use for anything about micro:bit, ELECFREAKS, Ring:bit, Wukong, Wonder Building Kit, MakeCode, NeoPixel or the rainbow LED strip, the Traffic Lights activity (case 01) or another case; when adding a case from wiki.elecfreaks.com; or when making a lesson, a 3D build guide or a page from one.
---

# ELECFREAKS micro:bit activities

Read the file of the case first; it holds everything read from the source. Do not work from memory.

**Wonder Building Kit:** its 48 cases, their pages, programs and what is done are in [wonder/index.md](wonder/index.md).

**Ring:bit Bricks Pack:**

| Case | Activity | File |
|---|---|---|
| 01 | Traffic Lights | [cases/case-01-traffic-lights.md](cases/case-01-traffic-lights.md) |
| 02 | Bricks Car | [cases/case-02-bricks-car.md](cases/case-02-bricks-car.md) |
| 03 | Temperature-controlled Fans | [cases/case-03-temperature-fan.md](cases/case-03-temperature-fan.md) |
| 04 | Smart Desk Lamp | [cases/case-04-smart-desk-lamp.md](cases/case-04-smart-desk-lamp.md) |
| 05 | Wipers | [cases/case-05-wipers.md](cases/case-05-wipers.md) |
| 06 | Trebuchet | [cases/case-06-trebuchet.md](cases/case-06-trebuchet.md) |
| 07 | Use Joystick:bit to Control the Car | not added yet |

Pages: `https://wiki.elecfreaks.com/en/microbit/building-blocks/ringbit-bricks-pack/ringbit_bricks_pack_case_NN/`

## The kit: Ring:bit Bricks Pack

From the product page: Ring:bit V2 board ×1, 360 degree servo ×2, rainbow LED strip ×1, rubber band ×6,
bricks 200+, screwdriver ×1. The page does not list the micro:bit itself or the batteries: check the box.

- The micro:bit is screwed onto the Ring:bit board, which has the battery box under it and three 3-pin
  headers for servos and the LED strip.
- The bricks are beams with round holes joined by pins, not studded bricks. This is **not** the NüKanTe kit
  of the `nukante-3d-parts` skill: never mix their parts, names or sizes.

Names to use for the parts, the same in every case:

| Name | What it is |
|---|---|
| Beam 15, Beam 5, Beam 2 | straight beam with that many holes; say the colour |
| Frame 5×7 | white open rectangle, 5 holes wide and 7 long |
| H piece | gray, a 3-hole bar at each end of a stem |
| L beam 3×5 | green, 3 holes and 5 holes, the corner counted in both |
| Black pin | short pin: joins 2 beams |
| Blue pin | long pin: joins 3 beams |
| T piece 3×3 | gray, a 3-hole bar with a stem of 2 more holes |
| Black connector | a pin with a round hole across its end: what is on it can turn |
| Blue pin with a cross end | short pin, one half an axle: what is on the cross end cannot turn |
| Gray pin, short gray pin | smooth: the parts can turn on it. The short one joins a beam and a thin beam |
| Gray connector | a round hole and a cross hole across it |
| Axle 3, 4, 5, 6, 7 | cross rod, that many holes long; 7 is black, the others gray |
| Black ring, yellow ring | hold parts on an axle; 1 hole and half a hole thick |
| Yellow bent beam, white curved piece | names of ours; both have round holes and cross holes |
| Gear 40, 24, 8 | they meet where the distance is the sum of their teeth / 16 |

## The 3D guides on the site

A case can be a page of the admin portal, `/admin/microbit/`: 3D build steps, then the program with the
lights of the model running it.

- Model and steps, one file for each case: `frontend/src/admin/microbit/trafficLights.js`, `bricksCar.js`, `fan.js`,
  `smartLamp.js`, `wipers.js`, `trebuchet.js`. Facts and post activity:
  `lessons.js` there. Page of the program: `*Program.jsx`, made of `blocks.jsx`. List of models: `src/admin/pages/MicrobitPage.jsx`. The admin can rename, move, hide, grade and edit them (`shared/build-guide/SavedBuildGuides.jsx`); the rows are in `build_models` as `microbit-<slug>`, so keep a slug once it is used.
- Parts: `shared/build-guide/three/ringbitParts.js`, names and sizes in `kit.js` (`RINGBIT`). One hole is 1.
- In a step: `alone` builds something beside the model, `bring` (with `beside` on its parts) puts it in place.
  `link` names the group of `motion()` a part moves with; `room` is the box that moving parts reach into.
- `models.test.js` counts the parts and checks that every pin is in a hole. Do the same for a new case.

## MakeCode

- Editor: https://makecode.microbit.org. Add the extension: Advanced, Extensions, search `ringbit`, pick
  **ringbitcar**. It brings the RingbitCar and the Neopixel blocks.
- For one motor by itself, or a sensor with a motor, the cases use the extension **servo** instead: `set servo P0
  angle to`. The motors of the kit turn all around: 90 stops them, 0 and 180 turn them one way and the other.
- LEDs on the strip count from 0, starting at the end with the wire.
- `set pixel color` changes nothing until `show` runs.
- "RGB (GRB format)" in the blocks is `NeoPixelMode.RGB` in code.
- The real code of a shared program: `https://makecode.microbit.org/api/<id>/text`, where `<id>` is the
  part after the last slash with its underscore, such as `_DdAU5d4kMJDh`. Trust it over the wiki's text.

## Adding a case

1. Download the wiki page, every picture on it, and the shared program. The build is only in the pictures:
   look at each step enlarged. The wiki also links a PDF with sharper steps.
2. Write `cases/case-NN-name.md` with the same headings as case 01.
3. Count the parts from the blue box of every step and add them up. Compare the total with the materials
   photo: they may differ, and then the steps win.
4. Compare the wiki's text, its block pictures, its drawings and the shared program. Write every difference
   under "Mistakes in the source"; do not fix one silently.
5. Check facts for children (history, science) with a second source.
6. Tag what is not certain: `[READ]` seen in a picture or the code, `[INFERRED]` worked out, `[MEASURE]`
   needs the real kit. Never raise a tag without a new source.
7. Change the table above.

## Using a case

- **Lesson:** objective, materials, build, code, test, then the challenge. Short sentences for children.
  SPRYtech's own words, not the wiki's.
- **3D build guide:** the viewer is `frontend/src/admin/shared/build-guide/`; see how a model in
  `frontend/src/admin/microbit/` is made. The sizes of the parts are estimates, `[MEASURE]`.
- **Pictures:** the wiki shows no licence for its pictures and text. Do not put them on the SPRYtech site
  or in a printed lesson without permission from ELECFREAKS; make our own, or link to the page.
- Do not say a program or a build was tested unless someone ran it on the real kit.
