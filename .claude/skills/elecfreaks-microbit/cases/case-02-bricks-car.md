# Case 02: Bricks Car

Build a car with two motors, and program its buttons and its tilt sensor to drive it.

- Page: https://wiki.elecfreaks.com/en/microbit/building-blocks/ringbit-bricks-pack/ringbit_bricks_pack_case_02/
- Build PDF: https://github.com/elecfreaks/learn-cn/raw/master/microbitKit/ring_bit_bricks_pack/files/Ringbit_Bricks_Pack_step_02_v1.1.pdf
- Program: https://makecode.microbit.org/S11325-26449-05244-65698
- Read on 2026-12-29. Not built or run on the real kit yet.
- On the site: `/admin/microbit/#bricks-car`, model in `frontend/src/admin/microbit/bricksCar.js`.

## Children learn

- An event, such as a button, starts its own blocks.
- A car with two motors turns when its wheels go different ways.
- The micro:bit feels how it is held: "screen up" and "screen down" are events too.

## Parts

Added up from the parts box of each step `[READ]`:

| Part | Count | Steps |
|---|---|---|
| White frame 5×7 | 1 | 1 |
| Green beam 5 | 2 | 3, 9 |
| Green beam 9 | 1 | 8 |
| Yellow beam 5 | 1 | 12 |
| Green L beam 3×5 | 2 | 6 |
| Gray H piece | 2 | 5 |
| Gray T piece 3×3 | 1 | 9 |
| Black pin | 22 | 2 (6), 3 (2), 4 (4), 6 (4), 7 (2), 8 (2), 9 (2) |
| Black connector (pin with a round hole) | 2 | 7 |
| Motor (360 degree servo) | 2 | 10 |
| Rim, tire | 2 each | 11 |
| Ring:bit with micro:bit and battery box | 1 | 12 |

## Build

"Front" is where the screen looks. `[READ]` unless tagged.

1. Lay down the frame, a long side to the front.
2. Push 6 black pins down through it, so they stick out below: 4 corners, 2 middle holes of the back.
3. Two black pins in the middle holes of the front, a green beam 5 on them.
4. Two black pins in each short side; the hole nearest the front stays empty.
5. An H piece on each pair of pins. The third hole of its foot sticks out at the back.
6. An L beam on the outside of each H piece: short arm on the 2 back holes of its top, long arm up at the back.
7. A connector in the second hole of each long arm, from the inside, and a black pin through its round end.
8. Green beam 9 on those 2 pins; 2 more black pins in its third hole from each end.
9. T piece on the 2 back pins below the frame, stem to the back; green beam 5 below the stem with 2 pins: the tail.
10. A motor on the 2 corner pins of each side, axle out.
11. A rim on each axle, a tire on each rim.
12. The ears of the board on the 2 pins of step 8, the yellow beam 5 on top. The board leans on the front
    beam. It leans 40 degrees in our model `[INFERRED]`: where it rests on the frame and the front beam.
13. Plug in the motors. From behind, the drawing has them in the left and the middle header.

`[MEASURE]` Which header is P0, which motor is "left", and whether the car drives to the side of the
screen. We took: left header from behind is P0, left and right as seen by a driver, screen in front. If the
car goes back when it should go forward, swap the two plugs.

## Program

The shared program `[READ]`; the block pictures of the wiki are the same:

```ts
input.onButtonPressed(Button.A, function () { RingbitCar.turnright() })
input.onGesture(Gesture.ScreenUp, function () { RingbitCar.back() })
input.onGesture(Gesture.ScreenDown, function () { RingbitCar.brake() })
input.onButtonPressed(Button.AB, function () { RingbitCar.forward() })
input.onButtonPressed(Button.B, function () { RingbitCar.turnleft() })
RingbitCar.init_wheel(AnalogPin.P0, AnalogPin.P1)
RingbitCar.forward()
```

From the source of the extension (tinkertanker/pxt-ringbitcar v3.1.4): turn right is left wheel forward and
right wheel back; turn left is the other way around; brake stops the signal of both motors.

**The car drives off as soon as it has power**, as `forward` is in `on start`: put it on the floor first.

## When it does not work

`[INFERRED]`; the wiki's own FAQ is empty. No movement: batteries, switch, plugs in P0 and P1. Wrong way:
swap the plugs. Only circles: a loose wheel or plug. Goes back by itself: a bump tipped the screen up.

## Mistakes in the source

- **Pins:** the text says P1 and P2; the program and its picture say P0 and P1. Follow the program.
- **Going back:** the text says "screen faces downside"; the program uses screen **up**.
- **Stopping:** the text says shake; the program uses screen **down**.
- **History text, do not copy it:**
  - It names "N.J. Guinou" for the steam three-wheeler of 1769; it was Nicolas-Joseph Cugnot.
  - It dates Daimler's four-wheeler to 1885; another source says 1886.
  - The patent dates of Benz, January 29 and November 2, 1886, are right. Bertha Benz's drive was in August
    1888; sources differ on the distance, so we give none.
  - Sources: https://group.mercedes-benz.com/company/tradition/company-history/forerunners-to-the-automobile.html,
    https://www.livescience.com/37538-who-invented-the-car.html,
    https://www.history.com/articles/who-built-the-first-automobile
