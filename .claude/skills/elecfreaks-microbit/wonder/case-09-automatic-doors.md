# Wonder kit, case 09: Automatic Doors

Build two sliding doors that open when somebody comes near.

- Page: https://wiki.elecfreaks.com/en/microbit/building-blocks/wonder-building-kit/wonder-building-kit-case-09
- Program: https://makecode.microbit.org/_8zWaUtHHD8Ec
- Read on 2026-12-29. Not built or run on the real kit yet.
- On the site: `/admin/microbit/#automatic-doors`, model, lesson and program in `frontend/src/admin/microbit/wonder/doors.js`.

## Parts and build

The parts of each step are in the model `[READ]`.
The sonar:bit stands on two black connectors in the gray piece with four pins; that comes from the photos of the wiki.

**The wiki contradicts itself:** its text says the sensor goes in P1, its wiring picture and its program say P0. The page uses P0.

`[INFERRED]` From the gears (12 to 20 teeth, then 12 on the rack), 138 degrees slide each door about 1 hole.

## Program

Extensions wukong and https://github.com/elecfreaks/pxt-sonarbit `[READ]`. Forever: 8 cm or less at P0: show yes, servo S0 (180) to 138, pause 5000, back to 0; else show no,
servo to 0, pause 500.

## Facts for the lesson

Heron's temple doors: https://kotsanas.com/exhibits/top20/the-automatic-opening-of-the-temple-gates/, https://arxiv.org/pdf/1101.3470.
Horton and Hewitt, invented 1954, sold from 1960: https://hortondoors.com/about-us/, https://en.wikipedia.org/wiki/Automatic_door
