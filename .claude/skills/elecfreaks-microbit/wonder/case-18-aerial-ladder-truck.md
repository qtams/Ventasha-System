# Wonder kit, case 18: The Aerial Ladder Truck

Build a truck that drives and lifts a ladder, driven with a remote control.

- Page: https://wiki.elecfreaks.com/en/microbit/building-blocks/wonder-building-kit/wonder-building-kit-case-18
- Program: https://makecode.microbit.org/_2vYd4UPpWf24
- Read on 2026-12-29. Not built or run on the real kit yet.
- On the site: `/admin/microbit/#aerial-ladder-truck`, model, lesson and program in `frontend/src/admin/microbit/wonder/ladderTruck.js`.

## Parts and build

The parts of each step are in the model `[READ]`.
`[INFERRED]` The movement of the scissor lift is computed. It is built at 20 degrees. The drawn beams can rise only about 45 degrees, but the
program asks for 52 more. The page says to lower 72 if the servo hums at the top.

`[MEASURE]` How far the lift really goes.

## Program

Two micro:bits, radio group 1 `[READ]`. The Joystick:bit is not in the box. Remote control, the same as in case 12: https://makecode.microbit.org/_f5DVqMKrtgYA.
Numbers: 1 both motors at -100, 2 both at 100, 3 M1 at 50 and M2 at -50, 4 the other way, 5 (button C) servo S7 (360) to 20, 6 (button D) to 72, 0 stop.

**The wiki contradicts itself:** its text says S0; its wiring picture and its program say S7. The page uses S7.

## Facts for the lesson

Aerial ladders of 75 to 107 feet: https://fireapparatusmagazine.com/?p=49248, https://www.firehouse.com/apparatus/article/10541628/the-apparatus-architect-part-14
