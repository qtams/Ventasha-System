# Wonder kit, case 33: The Two-wheeled Motorcycle

Build a motorcycle that you steer with a remote control.

- Page: https://wiki.elecfreaks.com/en/microbit/building-blocks/wonder-building-kit/Wonder-Building-Kit-case-33
- Program: https://makecode.microbit.org/_gp6KjP4J0DCU
- Read on 2026-12-29. Not built or run on the real kit yet.
- On the site: `/admin/microbit/#two-wheeled-motorcycle`, model, lesson and program in `frontend/src/admin/microbit/wonder/twoWheeler.js`.

## Parts and build

The parts of each step are in the model `[READ]`.
Two programs: the remote control is https://makecode.microbit.org/_9fqTmF6jqRo9, the motorcycle is the one above.
**The wiki contradicts itself:** its text and the steering say servo S1, but the program puts S0 in the middle at the start. The help on the page explains how to correct it.

`[INFERRED]` The fork leans 22.5 degrees. Which way 210 and 150 degrees steer.

## Program

`[READ]`

- on start: show icon heart, radio set group 1, set 360° servo S0 angle to 180 degrees
- on radio received receivedNumber: set v to receivedNumber
- forever: if v = 1: set motor M1 speed to 100, else if v = 2: set motor M1 speed to -100, else if v = 3: set 360° servo S1 angle to 210 degrees, else if v = 4: set 360° servo S1 angle to 150 degrees, else if v = 0: stop all motors, set 360° servo S0 angle to 180 degrees
- on start: initialize Joystick:bit, radio set group 1, show icon small heart
- forever: if stick X < 200: radio send number 4, else if stick X > 800: radio send number 3, else if stick Y < 200: radio send number 2, else if stick Y > 800: radio send number 1, else : radio send number 0

## Facts for the lesson

General knowledge and the model itself, no source looked up.
