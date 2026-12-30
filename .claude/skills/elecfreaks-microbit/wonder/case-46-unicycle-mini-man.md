# Wonder kit, case 46: The Unicycle Mini Man

Build a mini man on a unicycle who rides around a tower.

- Page: https://wiki.elecfreaks.com/en/microbit/building-blocks/wonder-building-kit/Wonder-Building-Kit-case-46
- Program: https://makecode.microbit.org/_X8dUPgCjMV4f
- Read on 2026-12-29. Not built or run on the real kit yet.
- On the site: `/admin/microbit/#unicycle-mini-man`, model, lesson and program in `frontend/src/admin/microbit/wonder/unicycle.js`.

## Parts and build

The parts of each step are in the model `[READ]`.
The wiki says that he rides on a tightrope. In the drawings a long axle holds him at the end of a beam that the motor turns. The wheel rolls on the floor and moves the feet. The page of the wiki has no moving picture.
A white beam with 13 holes is new in our part library (`W13`).

`[INFERRED]` Which way he rides, and that the wheel rolls and does not slide.

`[MEASURE]` Whether the wheel touches the floor: in the model it is 0.2 holes above it.

## Program

`[READ]`

- on start: show icon heart
- on button A pressed: set motor M1 speed to 20
- on button B pressed: stop motor M1

## Facts for the lesson

Hockey, five riders: https://en.wikipedia.org/wiki/Unicycle_hockey. The rest: general knowledge.
