# Wonder kit, case 26: The Corsair

Build the swinging pirate ship of a fair, with three steps.

- Page: https://wiki.elecfreaks.com/en/microbit/building-blocks/wonder-building-kit/Wonder-Building-Kit-case-26
- Program: https://makecode.microbit.org/_VrPehd4athgo
- Read on 2026-12-29. Not built or run on the real kit yet.
- On the site: `/admin/microbit/#corsair`, model, lesson and program in `frontend/src/admin/microbit/wonder/corsair.js`.

## Parts and build

The parts of each step are in the model `[READ]`.
`[INFERRED]` The swing is made smooth. The upper axle is in the second hole from the top.

## Program

Start: heart, servo S1 (360) to 90, `i` is 0. A: `i` + 1, at most 3. B: `i` - 1, at least 0. A+B: `i` is 0 `[READ]`.
Forever: 1: 60 and 120, pause 1000 each; 2: 30 and 150, pause 900; 3: 0 and 180, pause 800; 0: 90.

**The wiki contradicts itself:** its text says that B, too, makes the ship go higher; the program makes it go lower. The page follows the program.

## Facts for the lesson

Corsairs and the letter of marque: https://en.wikipedia.org/wiki/Letter_of_marque, https://rmg.co.uk/stories/topics/letters-marque
