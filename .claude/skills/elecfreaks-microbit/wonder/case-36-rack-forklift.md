# Wonder kit, case 36: The Forklift with a Mast

Build a forklift that lifts its fork with a rack.

- Page: https://wiki.elecfreaks.com/en/microbit/building-blocks/wonder-building-kit/Wonder-Building-Kit-case-36
- Program: https://makecode.microbit.org/_9FodsTURxTme
- Read on 2026-12-29. Not built or run on the real kit yet.
- On the site: `/admin/microbit/#rack-forklift`, model, lesson and program in `frontend/src/admin/microbit/wonder/rackForklift.js`.

## Parts and build

The parts of each step are in the model `[READ]`.
One turn of the small gears lifts the fork 4.7 holes.
The real base slopes a little; the model does not.

`[INFERRED]` Servo at 0 is up and at 360 is down, from the moving picture of the wiki. Which motor is M1 and which is M2.

## Program

`[READ]`

- on start: set 360° servo S0 angle to 0 degrees
- on button A pressed: set all motors speed M1 40 M2 40
- on button B pressed: set all motors speed M1 -40 M2 -40
- on button A+B pressed: stop all motors
- on logo touched: set 360° servo S0 angle to 360 degrees
- on logo released: set 360° servo S0 angle to 0 degrees

## Facts for the lesson

General knowledge and the model itself, no source looked up.
