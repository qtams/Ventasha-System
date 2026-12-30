# Case 01: Traffic Lights

Build a traffic light on a post, and program its three LEDs to change by themselves.

- Page: https://wiki.elecfreaks.com/en/microbit/building-blocks/ringbit-bricks-pack/ringbit_bricks_pack_case_01/
- Build PDF: https://github.com/elecfreaks/learn-cn/raw/master/microbitKit/ring_bit_bricks_pack/files/Ringbit_Bricks_Pack_step_01_v1.1.pdf
- Program: https://makecode.microbit.org/_DdAU5d4kMJDh
- Read on 2026-12-29. Not built or run on the real kit yet.

## Children learn

- An LED strip has numbered lights, and the numbers start at 0.
- A function gives a name to a group of blocks, so the main program reads like a sentence.
- `forever` repeats; `pause` counts in milliseconds (1000 ms is 1 second).

## Parts

Added up from the parts box of each step `[READ]`:

| Part | Count | Steps |
|---|---|---|
| White frame 5×7 | 2 | 1 |
| White beam 15 | 4 | 3 (2), 4, 10 |
| White beam 5 | 1 | 5 |
| White beam 2 | 2 | 10 |
| Yellow beam 5 | 3 | 11 (2), 12 |
| Green L beam 3×5 | 2 | 7, 9 |
| Gray H piece | 2 | 6, 8 |
| Black pin | 18 | 2 (8), 4, 6, 7, 8, 9 (2 each) |
| Blue pin | 8 | 5 (2), 10 (4), 11 (2) |
| Ring:bit with micro:bit and battery box | 1 | 12 |
| Rainbow LED strip, 3 LEDs | 1 | 13 |

## Build

Holes count from the left, seen from the front. Hole numbers were counted in the drawings `[READ]`.

1. Lay the 2 frames end to end, long sides to the front, with a gap of 1 hole between them.
2. Push 8 black pins into the long sides: on the front and on the back of each frame, in its first and
   third side hole.
3. Press a white beam 15 on the front pins and one on the back pins. The pins sit in holes 2, 6, 10 and 14.
4. Put a black pin upright in each end of the back row, on top of the frames. Press a white beam 15 on
   them, with its holes facing up (holes 1 and 15).
5. Lay the white beam 5 on that top beam and push 2 blue pins down through its end holes, into holes 10
   and 14. The pins stick out at the top; the board goes there later.
6. Stand an H piece inside the left frame, against its left short side. Fix its foot with 2 black pins,
   through the outer 2 of the 3 holes.
7. Fix the short arm of a green L beam to the top bar of the H piece with 2 black pins, on the side that
   faces right. The long arm points up, at the back.
8. Stand the second H piece in the same frame, against its right short side, with 2 black pins.
9. Fix the second L beam to it, on the side that faces left. The two L beams now face each other, with a
   slot 1 beam wide between them.
10. Slide the last white beam 15 upright into the slot: it is the post. Fix it from both sides: a white
    beam 2 with 2 blue pins at the left, higher up, and the same at the right, lower down.
11. Put a yellow beam 5 on each side of the post, level with its top. Join them through the post with 2
    blue pins, in the end holes.
12. Set the board on the right frame, with its two round ears over the 2 blue pins of step 5. Press the
    last yellow beam 5 on the pins to hold it. `[INFERRED]` that the pins go through the ears.
13. Stick the LED strip on the front of the post, **with the wire at the bottom**. Plug the wire into the
    header for **P0**.

`[MEASURE]` Look at the label of the header on the real board. The drawing of the back shows the wire in
the left one, with no readable label. Match the wire colours to the signs on the board.

## Program

Three functions, then the loop. This is the shared program `[READ]`:

```ts
function Red_LED_lights_on () {
    strip.setPixelColor(2, neopixel.colors(NeoPixelColors.Red))
    strip.setPixelColor(1, neopixel.colors(NeoPixelColors.Black))
    strip.setPixelColor(0, neopixel.colors(NeoPixelColors.Black))
    strip.show()
}
function Yellow_LED_lights_on () {
    strip.setPixelColor(2, neopixel.colors(NeoPixelColors.Black))
    strip.setPixelColor(1, neopixel.colors(NeoPixelColors.Yellow))
    strip.setPixelColor(0, neopixel.colors(NeoPixelColors.Black))
    strip.show()
}
function Green_LED_lights_on () {
    strip.setPixelColor(2, neopixel.colors(NeoPixelColors.Black))
    strip.setPixelColor(1, neopixel.colors(NeoPixelColors.Black))
    strip.setPixelColor(0, neopixel.colors(NeoPixelColors.Green))
    strip.show()
}
let strip: neopixel.Strip = null
strip = neopixel.create(DigitalPin.P0, 3, NeoPixelMode.RGB)
basic.forever(function () {
    Red_LED_lights_on()
    basic.pause(3000)
    Yellow_LED_lights_on()
    basic.pause(1000)
    Green_LED_lights_on()
    basic.pause(3000)
})
```

In blocks:

1. Advanced, Extensions, search `ringbit`, add **ringbitcar**.
2. In `on start`: set `strip` to NeoPixel at pin **P0** with **3** leds as **RGB (GRB format)**.
3. Advanced, Functions, Make a Function: `Red LED lights on`, then one for yellow and one for green.
4. In each function set all three LEDs, two of them black (off), then `show`.
5. In `forever`: call red, pause 3000, call yellow, pause 1000, call green, pause 3000.

| LED | Place | Colour |
|---|---|---|
| 2 | top | red |
| 1 | middle | yellow |
| 0 | bottom, at the wire | green |

**Result:** red 3 seconds, yellow 1 second, green 3 seconds, then red again, without end.

## When it does not work

`[INFERRED]` from the program and the wiring; the wiki's own FAQ is empty.

- No light at all: is the board switched on, are the batteries good, is the strip on P0, the plug the
  right way round?
- Red at the bottom: the strip is upside down. The wire belongs at the bottom.
- Colours stay the same: a function has no `show` at its end.
- Two lights at once: a function does not set the other two LEDs to black.
- No Neopixel blocks: the extension is not added.

## Challenge

The wiki's Exploration part is empty; these are ours.

1. The program goes red, yellow, green, red. A real light in the Philippines goes green, yellow, red, green.
   Move the blocks so it is like the street.
2. Make the yellow light blink three times before red.
3. Press button A to ask to cross: the light turns red sooner.

## Mistakes in the source

- **Drawing of step 13** shows red at the bottom and blue-green at the top. The program and the photo of
  the finished model have red at the top. Follow the program.
- **Materials photo** shows 6 blue pins and no white beam 2. The steps need 8 blue pins and 2 white beams 2.
- **"Third LED"** in the text is number 2 in the program, because counting starts at 0.
- **Order of the lights** is not that of a real traffic light; see challenge 1.
- **History text, do not copy it:**
  - It names "De Hart" as the maker of the London light of December 1868. Other sources name J. P. Knight,
    a railway engineer.
  - It says the lamp exploded on its "twenty-third birth day"; it must mean its 23rd day. The lamp failed
    in 1869. The exact day is not confirmed.
  - It dates William Potts's three-colour light in Detroit to 1918. Other sources say 1920 for the
    three-colour tower, and one says 1917 for the yellow light.
  - Cleveland 1914 as the first electric light is not confirmed; others name 1912.
  - Sources: https://en.wikipedia.org/wiki/History_of_traffic_lights,
    https://en.wikipedia.org/wiki/William_Potts_(inventor)
