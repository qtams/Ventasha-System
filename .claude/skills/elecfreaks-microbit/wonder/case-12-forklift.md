# Wonder kit, case 12: The Forklift

Build a truck that drives and lifts, driven with a remote control.

- Page: https://wiki.elecfreaks.com/en/microbit/building-blocks/wonder-building-kit/wonder-building-kit-case-12
- Program: https://makecode.microbit.org/_UoAP69ArTfyT
- Read on 2026-12-29. Not built or run on the real kit yet.
- On the site: `/admin/microbit/#forklift`, model, lesson and program in `frontend/src/admin/microbit/wonder/forklift.js`.

## Parts and build

The parts of each step are in the model `[READ]`.
The two front frames are level with the two lower frames, not with the board: seen in the photo of the wiki.

`[INFERRED]` The fork is put on so its teeth are just above the floor at 0 degrees. The drawings show it higher.

## Program

Two micro:bits, radio group 1 `[READ]`. The Joystick:bit is not in the box. Remote control: https://makecode.microbit.org/_f5DVqMKrtgYA.
Numbers: 1 both motors at -100, forward, 2 both at 100, back, 3 M1 at 50 and M2 at -50, 4 the other way, 5 (button C) servo S0 (360) to 0, 6 (button D) to 60, 0 stop.
Whether 3 is left is `[INFERRED]`. _VcEPXd2Ds2Wh is another example on the page: not used. The page also names the sonar:bit extension, but this program does not use it.

## Facts for the lesson

Clark's truck of 1917, without a fork: https://clarkmheu.com/en/company/history, https://en.wikipedia.org/wiki/Forklift
