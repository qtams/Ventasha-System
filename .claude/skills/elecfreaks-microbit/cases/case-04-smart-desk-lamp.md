# Case 04: Smart Desk Lamp

Build a lamp that goes on when it is dark and off when it is light.

- Page: https://wiki.elecfreaks.com/en/microbit/building-blocks/ringbit-bricks-pack/ringbit_bricks_pack_case_04/
- Build PDF: https://github.com/elecfreaks/learn-cn/raw/master/microbitKit/ring_bit_bricks_pack/files/Ringbit_Bricks_Pack_step_04_v1.1.pdf
- Program: https://makecode.microbit.org/_3972aULrT1Dz
- Read on 2026-12-29. Not built or run on the real kit yet.
- On the site: `/admin/microbit/#smart-desk-lamp`, model in `frontend/src/admin/microbit/smartLamp.js`.

## Children learn

- The screen of the micro:bit can also feel light: a number from 0 to 255.
- Two numbers, one for on and one for off, keep the lamp from blinking.
- A lamp that goes off by itself saves power.

## Parts

Added up from the parts box of each step `[READ]`:

Frame 1; white beam 15 ×4; yellow beam 5 ×1; green beam 9 ×6; L beam 2; H piece 2; black pin 26, long blue pin 2;
black connector 4; LED strip 1; Ring:bit with micro:bit 1.

## Build

The 14 steps, in our words, are in `smartLamp.js` `[READ]` from the drawings.

- The drawing has the LED strip on top of the roof. The photo has it hanging under it, in a loop with about 6
  LEDs. We follow the photo: a desk lamp has to shine down.

`[MEASURE]` Which header is P0, how the strip is held, how far the arm goes up.

## Program

Extension: ringbit, which brings the Neopixel blocks; neopixel alone also works. The shared program `[READ]`:

```ts
let strip = neopixel.create(DigitalPin.P0, 10, NeoPixelMode.RGB)
basic.forever(function () {
    if (input.lightLevel() < 10) { strip.showColor(neopixel.colors(NeoPixelColors.White)) }
    if (input.lightLevel() > 15) { strip.showColor(neopixel.colors(NeoPixelColors.Black)) }
})
```

Black means off. The program says 10 LEDs. That is fine when the strip has fewer; count them on the real kit.

## When it does not work

`[INFERRED]` Never on: the room is not dark enough for 10, so use a bigger number. Blinks: the lamp shines on
the screen, so move the two numbers further apart.

## Mistakes in the source

- **Strip:** the drawing and the photo differ, see Build.
- **History text, do not copy it:** it gives Heinrich Göbel the light bulb, which is disputed. We tell of Joseph
  Swan and Thomas Edison: https://www.livescience.com/43424-who-invented-the-light-bulb.html,
  https://ethw.org/Edison%27s_Incandescent_Lamp
