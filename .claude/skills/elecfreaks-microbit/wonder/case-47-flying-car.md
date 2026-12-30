# Wonder kit, case 47: The Flying Car

Build a car that flaps its wings while it drives.

- Page: https://wiki.elecfreaks.com/en/microbit/building-blocks/wonder-building-kit/Wonder-Building-Kit-case-47
- Program: https://makecode.microbit.org/_2mW5X7euYTVd
- Read on 2026-12-29. Not built or run on the real kit yet.
- On the site: `/admin/microbit/#flying-car`, model, lesson and program in `frontend/src/admin/microbit/wonder/flyingCar.js`.

## Parts and build

The parts of each step are in the model `[READ]`.
The motor turns the back wheels only. The front wheels are gears that roll on the floor, and a rod on each one moves a wing. The page of the wiki has no moving picture.

`[INFERRED]` That 100 is forward. The rods lean when the pin is at the back, so that they stay in front of the wings.

`[MEASURE]` Whether the front wheels roll well enough on a smooth floor.

## Program

`[READ]`

- on start: show icon heart
- on button A pressed: set motor M1 speed to 100
- on button B pressed: stop motor M1

## Facts for the lesson

Aerocar, 1949: https://eaa.org/eaa-museum/museum-collection/aircraft-collection-folder/1949-taylor-aerocar---n4994p. Leonardo and the ornithopter: general knowledge, no source looked up.
