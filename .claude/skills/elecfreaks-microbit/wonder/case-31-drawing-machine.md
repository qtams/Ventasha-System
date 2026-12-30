# Wonder kit, case 31: The Drawing Machine

Build a machine that draws the same line again and again.

- Page: https://wiki.elecfreaks.com/en/microbit/building-blocks/wonder-building-kit/Wonder-Building-Kit-case-31
- Program: https://makecode.microbit.org/_KRcLTWaab2sk
- Read on 2026-12-29. Not built or run on the real kit yet.
- On the site: `/admin/microbit/#drawing-machine`, model, lesson and program in `frontend/src/admin/microbit/wonder/drawingMachine.js`.

## Parts and build

The parts of each step are in the model `[READ]`.
The crank on the front motor is 2 long. The pen beam is joined at its fifth hole.
The wiki says that changing M1 and M2 changes the picture. In its drawings nothing is on the axle of the back motor, so M2 does nothing.

`[INFERRED]` Which motor is M1, and which way it turns.

## Program

`[READ]`

- on start: show icon asleep
- on button A pressed: set all motors speed: M1 to 30, M2 to 20
- on button B pressed: stop all motors

## Facts for the lesson

General knowledge and the model itself, no source looked up.
