# Case 05: Wipers

Build two wipers that one motor swings, and start and stop them with the buttons.

- Page: https://wiki.elecfreaks.com/en/microbit/building-blocks/ringbit-bricks-pack/ringbit_bricks_pack_case_05/
- Build PDF: https://github.com/elecfreaks/learn-cn/raw/master/microbitKit/ring_bit_bricks_pack/files/Ringbit_Bricks_Pack_step_05_v1.1.pdf
- Program: https://makecode.microbit.org/_6Pvbj1fPt33f
- Read on 2026-12-29. Not built or run on the real kit yet.
- On the site: `/admin/microbit/#wipers`, model in `frontend/src/admin/microbit/wipers.js`.

## Children learn

- A crank and a rod turn a round motion into a swing.
- Four beams with equal opposite sides keep the two wipers parallel.
- One button starts the motor, the other one stops it.

## Parts

Added up from the parts box of each step `[READ]`:

Frame 2; white beam 15 ×4, thin white beam 5 ×1; yellow beam 5 ×1; green beam 13 ×2, 11 ×3, 9 ×1; black beam 2
×1; L beam 2; H piece 2; black pin 26, gray pin 6, short gray pin 4; black connector 2; motor 1; Ring:bit with
micro:bit 1.

## Build

The 17 steps, in our words, are in `wipers.js` `[READ]` from the drawings.

- Gray pins go where parts have to move; black pins hold too tight.
- Crank 1 hole, rod 10 holes, joined to the left wiper 2 holes above its end. With these sizes the crank can go
  all around; the wipers go 15 degrees to the left and 49 to the right `[INFERRED]`.

`[MEASURE]` That swing, how far the board leans, the plug.

## Program

Extension: servo. The shared program `[READ]`:

```ts
input.onButtonPressed(Button.A, function () { servos.P0.setAngle(180) })
input.onButtonPressed(Button.B, function () { servos.P0.setAngle(90) })
```

The motor never turns back: only the crank makes the wipers do so.

## When it does not work

`[INFERRED]` Stuck: a black pin where a gray one belongs. Motor turns, wipers do not: the cross hole of the black
beam goes on the motor. Creeps after B: try 89 or 91.

## Facts for the lesson

Mary Anderson, patent of November 10, 1903: https://lemelson.mit.edu/resources/mary-anderson,
https://en.wikipedia.org/wiki/Mary_Anderson_(inventor)
