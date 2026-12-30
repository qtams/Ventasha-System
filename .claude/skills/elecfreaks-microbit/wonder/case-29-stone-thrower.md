# Wonder kit, case 29: The Stone Thrower

Build a car that drives and throws a paper ball.

- Page: https://wiki.elecfreaks.com/en/microbit/building-blocks/wonder-building-kit/Wonder-Building-Kit-case-29
- Program: https://makecode.microbit.org/_K6oek8JP8bgf
- Read on 2026-12-29. Not built or run on the real kit yet.
- On the site: `/admin/microbit/#stone-thrower`, model, lesson and program in `frontend/src/admin/microbit/wonder/stoneThrower.js`.

## Parts and build

The parts of each step are in the model `[READ]`.
`[INFERRED]` The arm turns in its sixth hole and rests on the back frame. The arms of the motor turn once for each press and push the short end down;
the page computes that push. A blue pin in the hanging white H piece has no use that we could find.

`[MEASURE]` Whether half a second at 80 is one whole turn.

## Program

Start: heart. A: M1 at 80, pause 500, stop M1. Forever: button B held: M2 at -100, else stop M2 `[READ]`.

## Facts for the lesson

Throwing machines and their lever: https://www.pbs.org/wgbh/nova/lostempires/trebuchet/trebuchet.html, https://illumin.usc.edu/the-trebuchet
