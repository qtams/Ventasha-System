# Wonder kit, case 14: The Reading Range Guitar

Build a guitar that plays a note for how far your hand is.

- Page: https://wiki.elecfreaks.com/en/microbit/building-blocks/wonder-building-kit/wonder-building-kit-case-14
- Program: https://makecode.microbit.org/_1YvYtE8RM8oL
- Read on 2026-12-29. Not built or run on the real kit yet.
- On the site: `/admin/microbit/#reading-range-guitar`, model, lesson and program in `frontend/src/admin/microbit/wonder/guitar.js`.

## Parts and build

The parts of each step are in the model `[READ]`.
The guide places the rail with its stop in one step. The sensor is drawn on the ring holes `[INFERRED]`.

## Program

Extensions wukong and https://github.com/elecfreaks/pxt-sonarbit `[READ]`. Start: show a note, built-in speaker on. Forever: `x` is the distance in cm at P1;
from 6 cm on, each 2 cm is one note, High C to High B, up to 20 cm. Outside that it is quiet. The sound in the 3D page when a note is chosen is our own addition.

## Facts for the lesson

Leon Theremin and his instrument, 1920: https://lemelson.mit.edu/resources/leon-theremin, https://historyofinformation.com/detail.php?entryid=1617
