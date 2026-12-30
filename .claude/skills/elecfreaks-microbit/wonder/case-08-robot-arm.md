# Wonder kit, case 08: The Robot Arm

Build an arm that turns, lifts and grabs, driven with a remote control.

- Page: https://wiki.elecfreaks.com/en/microbit/building-blocks/wonder-building-kit/wonder-building-kit-case-08
- Program: https://makecode.microbit.org/_L5YAk7b887dC
- Read on 2026-12-29. Not built or run on the real kit yet.
- On the site: `/admin/microbit/#robot-arm`, model, lesson and program in `frontend/src/admin/microbit/wonder/robotArm.js`.

## Parts and build

The parts of each step are in the model `[READ]`.
The base has the board at the front; the lower motor (M2) turns the post, the servo (S0) lifts the arm, the upper motor (M1) turns
a worm between two gears with 24 teeth, and so opens and closes the claw. The big gear has cross holes one hole from its middle.

`[INFERRED]` The arm lies level at 0 degrees. The way the post turns for "left", and how far the fingers open (45 degrees), are read
from the drawings only. The 3D arm turns 40 degrees to each side; the real one has no stop, so its wires can twist. The 3D model shows only
the wire that stays still.

## Program

Two micro:bits, radio group 0 `[READ]`. The Joystick:bit is not in the box. Remote control: https://makecode.microbit.org/_EAT7WFD5yKVX.
Numbers: 1 up and 2 down (`v` changes by 2 degrees each 100 ms, from 0 to 90), 3 and 4 M2 at 25 and -35, 5 (button C) M1 at -80, clamp, 6 (button D) M1 at 80,
release, 0 stop. The page has a second pair of programs, _X8fi3JXR4Ybp and _544Vadd8sHJc, for another example: not used.

## Facts for the lesson

Unimate, 1961, General Motors, unloading hot metal (sources differ on the town, so the page does not name it): https://en.wikipedia.org/wiki/Unimate, https://www.automate.org/robotics/engelberger/joseph-engelberger-unimate
