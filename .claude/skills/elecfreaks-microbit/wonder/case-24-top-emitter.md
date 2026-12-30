# Wonder kit, case 24: The Top Emitter

Build a machine that spins a top and lets it fall.

- Page: https://wiki.elecfreaks.com/en/microbit/building-blocks/wonder-building-kit/Wonder-Building-Kit-case-24
- Program: https://makecode.microbit.org/_Vw1agAfMAccF
- Read on 2026-12-29. Not built or run on the real kit yet.
- On the site: `/admin/microbit/#top-emitter`, model, lesson and program in `frontend/src/admin/microbit/wonder/topEmitter.js`.

## Parts and build

The parts of each step are in the model `[READ]`.
`[INFERRED]` With the servo at 36 the tray is under the top. In our model it misses the middle by half a hole. The gears make the top turn 41.7 times
while the motor turns once. How the top falls and slows down is our own.

`[MEASURE]` Whether the tray really holds the top at 36.

## Program

Start: diamond. Forever: button A held: servo S1 (360) to 36 and M1 at 100; else servo to 0 and stop M1 `[READ]`.

## Facts for the lesson

Old tops of clay, about 3500 BC, city of Ur: https://www.artofplay.com/blogs/stories/history-of-spinning-tops (a shop's article, no better source found);
https://www.penn.museum/sites/expedition?p=4628 says that the history has great gaps.
