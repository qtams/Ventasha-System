# Wonder kit, case 40: The Bow

Build a bow with a gate that a servo opens.

- Page: https://wiki.elecfreaks.com/en/microbit/building-blocks/wonder-building-kit/Wonder-Building-Kit-case-40
- Program: https://makecode.microbit.org/_4U1CcwP1bCXi
- Read on 2026-12-29. Not built or run on the real kit yet.
- On the site: `/admin/microbit/#bow`, model, lesson and program in `frontend/src/admin/microbit/wonder/bow.js`.

## Parts and build

The parts of each step are in the model `[READ]`.
**Not in the drawings:** the rubber band and the arrow are only in the moving picture of the wiki. The guide does not draw them; the page has a note about them, with a safety warning.

`[INFERRED]` 280 degrees is up and 235 is down.

## Program

`[READ]`

- on start: set 360° servo S0 angle to 280 degrees, set i to 0
- on logo touched: change i by 1, if i = 1: set 360° servo S0 angle to 235 degrees, if i = 2: set 360° servo S0 angle to 280 degrees, change i by -2
- forever: if button A is pressed: set motor M1 speed to 30, else if button B is pressed: set motor M1 speed to -30, else : stop motor M1

## Facts for the lesson

70 meters: https://worldarchery.org/sport/history/archery-olympics
