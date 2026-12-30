# Wonder kit, case 37: The Steering Vehicle

Build a car whose front wheels are steered by a rack.

- Page: https://wiki.elecfreaks.com/en/microbit/building-blocks/wonder-building-kit/Wonder-Building-Kit-case-37
- Program: https://makecode.microbit.org/_Eqb7fEREYacV
- Read on 2026-12-29. Not built or run on the real kit yet.
- On the site: `/admin/microbit/#steering-vehicle`, model, lesson and program in `frontend/src/admin/microbit/wonder/steeringVehicle.js`.

## Parts and build

The parts of each step are in the model `[READ]`.
`[INFERRED]` The front wheels turn about 23 degrees when the servo turns 60. That -40 is forward.

## Program

`[READ]`

- on start: set 360° servo S0 angle to 180 degrees
- on button A pressed: set 360° servo S0 angle to 120 degrees, set all motors speed M1 -40 M2 -40
- on button B pressed: set 360° servo S0 angle to 240 degrees, set all motors speed M1 -40 M2 -40
- on button A+B pressed: stop all motors, set 360° servo S0 angle to 180 degrees

## Facts for the lesson

General knowledge and the model itself, no source looked up.
