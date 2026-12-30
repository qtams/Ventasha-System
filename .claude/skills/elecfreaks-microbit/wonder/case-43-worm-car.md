# Wonder kit, case 43: The Worm Car

Build a car that crawls like a worm, with no motor on its wheels.

- Page: https://wiki.elecfreaks.com/en/microbit/building-blocks/wonder-building-kit/Wonder-Building-Kit-case-43
- Program: https://makecode.microbit.org/_Dp7TAW80jJAE
- Read on 2026-12-29. Not built or run on the real kit yet.
- On the site: `/admin/microbit/#worm-car`, model, lesson and program in `frontend/src/admin/microbit/wonder/wormCar.js`.

## Parts and build

The parts of each step are in the model `[READ]`.
A catch on each axle lets the wheels roll one way only. It leans 27 degrees, measured in the drawing. The program has no buttons.

`[INFERRED]` The angle between the legs is the angle of the servo; it agrees with the moving picture of the wiki.

## Program

`[READ]`

- on start: show icon snake
- forever: set 360° servo S1 angle to 155 degrees, pause (ms) 500, set 360° servo S1 angle to 65 degrees, pause (ms) 500

## Facts for the lesson

General knowledge and the model itself, no source looked up.
