# Case 06: Trebuchet

Build a throwing machine with two motors, two gears and rubber bands.

- Page: https://wiki.elecfreaks.com/en/microbit/building-blocks/ringbit-bricks-pack/ringbit_bricks_pack_case_06/
- Build PDF: https://github.com/elecfreaks/learn-cn/raw/master/microbitKit/ring_bit_bricks_pack/files/Ringbit_Bricks_Pack_step_06_v1.1.pdf
- Program: https://makecode.microbit.org/_AM7FejLdJD2m
- Read on 2026-12-29. Not built or run on the real kit yet.
- On the site: `/admin/microbit/#trebuchet`, model in `frontend/src/admin/microbit/trebuchet.js`.

**Safety:** throw only soft, light things, such as a paper ball. Never at people or animals, and keep faces and
fingers away from the arm. This is our rule; the wiki gives none.

## Children learn

- A stretched rubber band keeps energy, and gives it back at once.
- A small gear on a big one makes the motor slow and strong: 8 teeth on 40.
- The order of the steps in a program, and the pauses, make the machine work.

## Parts

Added up from the parts box of each step `[READ]`:

Frame 1; white beam 15 ×5, white beam 2 ×1, thin white beam 4 ×1; yellow beam 5 ×3, 3 ×1, thin 3 ×1, yellow bent
beam 2; green beam 11 ×2, 9 ×1, 7 ×1, 5 ×3; L beam 3; white curved piece 2; H piece 1; T piece 2; black pin 25, long
blue pin 10, blue pin with a cross end 3, short gray pin 3; black connector 3, gray connector 2; axle 7 ×8, 5 ×2,
4 ×1, 3 ×2; yellow tube 2, black ring 8, yellow ring 17; gears 40 and 8, 1 each; motor 2; Ring:bit with
micro:bit 1; rubber band 3.

## Build

The drawings have 46 steps; `trebuchet.js` puts them together in 29, in our words `[READ]`:

| Ours | Drawings | What |
|---|---|---|
| 1–5 | 1–10 | base, leaning beams, yellow bent beams, frame |
| 6–13 | 11–22 | the two motors and the hooks of the board |
| 14–17 | 23–26 | board, latch, top axle, hook at the bottom |
| 18–22 | 27–31, 40–42 | pulling arm, big gear, small gear |
| 23–27 | 32–39, 43–45 | throwing arm with its bucket |
| 28–29 | 46 | rubber bands, plugs |

- Two rubber bands tied together go from the tip of the pulling arm to the bucket; one goes from the black
  rings of that arm to the gray connector at the bottom.
- The throwing arm turns in the third hole from the top of the leaning beams, under the latch.
- In our model the battery box and the green beam 7 behind it overlap a little `[MEASURE]`.

## Program

Extension: servo. The shared program `[READ]`; the text of the wiki is the same:

```ts
input.onButtonPressed(Button.A, function () {
    servos.P1.setAngle(180)   // pull back
    basic.pause(300)
    servos.P1.setAngle(90)
    basic.pause(1000)
    servos.P2.setAngle(0)     // latch away: throw
    basic.pause(1000)
    servos.P2.setAngle(90)
    basic.pause(1000)
    servos.P1.setAngle(0)     // let the pulling arm go back
    basic.pause(300)
    servos.P1.setAngle(90)
    basic.pause(500)
    servos.P2.setAngle(180)   // latch back
    basic.pause(1000)
    servos.P2.setAngle(90)
    basic.pause(1600)
})
```

The comments are ours `[INFERRED]`: motor 1 pulls, motor 2 turns the latch. The wiki says it goes back to its
start by itself. `[MEASURE]` How far each motor turns in its time (our 3D model: arm 18 degrees, latch half a
turn, throw 82 degrees, until the arm hits the black ring at the top), and that the arm does come down.

## When it does not work

`[INFERRED]` The arm does not fly: loose rubber bands, or something touches it. The motors do not come back to
the same place: they turn for a time, not to a place, so change the pauses a little.

## Mistakes in the source

- **Plugs:** the drawing has the motors in the two left headers seen from behind, P0 and P1 as we count them; the
  program uses P1 and P2. Follow the program. `[MEASURE]`
- "Background Knowledge", "Exploration" and "FAQ" are empty.

## Facts for the lesson

Weights in place of people pulling ropes: 12th century. Warwolf, Stirling Castle, 1304.
https://en.wikipedia.org/wiki/Warwolf, https://www.aaas.org/trebuchets-and-their-modern-use,
https://history.howstuffworks.com/european-history/trebuchet.htm
