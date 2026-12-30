# Wonder kit, case 20: The Smart Airer

Build a clothes rack that goes inside by itself when it rains.

- Page: https://wiki.elecfreaks.com/en/microbit/building-blocks/wonder-building-kit/wonder-building-kit-case-20
- Program: https://makecode.microbit.org/_diR3FMErAfWF
- Read on 2026-12-29. Not built or run on the real kit yet.
- On the site: `/admin/microbit/#smart-airer`, model, lesson and program in `frontend/src/admin/microbit/wonder/airer.js`.

## Parts and build

The parts of each step are in the model `[READ]`.
The drawings are 32 steps in the guide. The place of the water level sensor comes from the photos: screwed to the white L beam.
A white beam with 5 holes has no pins in its own drawing; two long blue pins hold it later. In our model a gap of half a hole is left there.

`[INFERRED]` The doors open 90 degrees, the rack slides 5.9 holes (computed), and which motor is M1 and which is M2.

## Program

Extensions wukong and iot-environment-kit (https://github.com/tinkertanker/pxt-iot-environment-kit) `[READ]`. Start: `rainwater` is false.
A: M1 and M2 at -50, pause 500, servo S1 (360) to 210, stop all motors, `rainwater` false.
B: servo S1 to 360, pause 500, M1 and M2 at 50, pause 500, stop all motors, `rainwater` true.
Forever: water level at P1 more than 10 and not `rainwater`: the same as B. Less than 10 and `rainwater`: set it to false.

## Facts for the lesson

Drying clothes indoors and outdoors: https://www.wtamu.edu/~cbaird/sq/2015/03/06/when-hang-drying-clothes-which-is-faster-indoors-or-outdoors/
