# Case 03: Temperature-controlled Fans

Build a fan that starts when it is warm and stops when it is cool.

- Page: https://wiki.elecfreaks.com/en/microbit/building-blocks/ringbit-bricks-pack/ringbit_bricks_pack_case_03/
- Build PDF: https://wiki-media-ef.oss-cn-hongkong.aliyuncs.com/docs/microbit/building-blocks/ringbit-bricks-pack/files/Ringbit_Bricks_Pack_step_03_v1.2.pdf
- Program: https://makecode.microbit.org/_UXj23eXHjXaC
- Read on 2026-12-29. Not built or run on the real kit yet.
- On the site: `/admin/microbit/#temperature-fan`, model in `frontend/src/admin/microbit/fan.js`.

## Children learn

- A sensor and "if" let a machine decide by itself.
- Two numbers, one to start and one to stop, keep it from going on and off all the time.
- A big gear on a small one makes it fast: 40 teeth on 8 is 5 turns for 1.

## Parts

Added up from the parts box of each step; the materials picture has the same `[READ]`:

Frame 2; white beam 15 ×4, thin white beam 5 ×2; yellow beam 5 ×1, thin yellow beam 3 ×1; green beam 7 ×1; black
beam 2 ×2; L beam 2; white curved piece 2; H piece 2; black pin 16, long blue pin 8, blue pin with a cross end
4, short gray pin 2; black connector 2, gray connector 4; axle 7 ×1, 6 ×1, 5 ×2; yellow tube 2, black ring 1,
yellow ring 4; gears 40, 24 and 8, 1 each; motor 1; Ring:bit with micro:bit 1. Also a sheet of paper.

## Build

The 21 steps, in our words, are in `fan.js` `[READ]` from the drawings. What is easy to get wrong:

- The axle of the motor is not in its middle: that side goes up, or the gears do not touch.
- The drawing has one yellow beam at the board; the photo has a second one on top of it. We follow the drawing.
- The drawings have no step for the paper. Our three steps for it come from the photos `[INFERRED]`.

`[MEASURE]` The size of the paper (14 holes wide in our model), how far the board leans, the plug.

## Program

Extension: servo. The shared program `[READ]`:

```ts
basic.forever(function () {
    if (input.temperature() > 28) { servos.P1.setAngle(0) }
    if (input.temperature() < 26) { servos.P1.setAngle(90) }
})
```

Between 26 and 28 nothing changes. A cool room never reaches 28: choose two other numbers. The micro:bit
measures its own chip, so it reads a little more than the air.

## When it does not work

`[INFERRED]` Never starts: numbers too high, batteries, plug in P1. Motor turns, fan does not: turn the motor
over, so the gears meet. Turns the wrong way: 180 in place of 0.

## Mistakes in the source

- **Port:** the text says P0 for turning; the program uses P1 for both. Follow the program.
- **History text, do not copy it:** it names "Shule" and 1880 for the electric fan. Our sources give Schuyler
  Wheeler, 1882: https://en.wikipedia.org/wiki/Schuyler_Wheeler,
  https://www.familytreemagazine.com/article/Cooling-Trends
