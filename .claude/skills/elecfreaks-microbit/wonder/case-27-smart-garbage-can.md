# Wonder kit, case 27: The Smart Garbage Can

Build a can that opens its lid when a hand is near.

- Page: https://wiki.elecfreaks.com/en/microbit/building-blocks/wonder-building-kit/Wonder-Building-Kit-case-27
- Program: https://makecode.microbit.org/_XeMXzj7z3JFx
- Read on 2026-12-29. Not built or run on the real kit yet.
- On the site: `/admin/microbit/#smart-garbage-can`, model, lesson and program in `frontend/src/admin/microbit/wonder/smartBin.js`.

## Parts and build

The parts of each step are in the model `[READ]`.
`[INFERRED]` The two slanted white beams have a little play: their holes are 13.9 apart, the beam needs 14. The lid opens 60 degrees. The way of the
wires. The side to which the sensor looks is from the drawings.

## Program

Extensions wukong and iot-environment-kit `[READ]`. Start: heart. Forever: distance at P1 above 4 and below 8 cm: servo S1 (360) to 30, pause 3000,
to 90, pause 1000. Else: 90.

**The wiki contradicts itself:** its text and its wiring picture say S0 and P0; its program says S1 and P1. The page and the wires follow the program.

## Facts for the lesson

Compost: https://www.epa.gov/recycle/composting-home. Recycling of paper, glass and metal: general knowledge, no source looked up.
