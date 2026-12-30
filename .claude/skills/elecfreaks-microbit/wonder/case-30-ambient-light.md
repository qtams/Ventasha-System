# Wonder kit, case 30: The Ambient Light

Build a table lamp that shows the colors of the rainbow.

- Page: https://wiki.elecfreaks.com/en/microbit/building-blocks/wonder-building-kit/Wonder-Building-Kit-case-30
- Program: https://makecode.microbit.org/_hHDAH6Fz6YCb
- Read on 2026-12-29. Not built or run on the real kit yet.
- On the site: `/admin/microbit/#ambient-light`, model, lesson and program in `frontend/src/admin/microbit/wonder/ambientLight.js`.

## Parts and build

The parts of each step are in the model `[READ]`.
No wire: the lights are the four on the Wukong board, which hangs upside down.

`[INFERRED]` How bright the lights are, and how far they shine.

## Program

Extensions wukong and neopixel `[READ]`. Start: strip at P16, 4 lights, RGB (GRB), `i` is 0. A: `i` + 1. B: `i` is 0.
Forever: 1 to 7: red, orange, yellow, green, blue, indigo, violet; 8: back to 0; 0: black.

## Facts for the lesson

Seven colors and rain drops: https://www.nesdis.noaa.gov/about/k-12-education/optical-phenomena/what-causes-rainbow. Three lights in one LED: general knowledge, no source looked up.
