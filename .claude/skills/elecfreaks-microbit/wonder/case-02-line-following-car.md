# Wonder kit, case 02: Line-following Cars

Build a car with a line sensor that drives along a black line.

- Page: https://wiki.elecfreaks.com/en/microbit/building-blocks/wonder-building-kit/wonder-building-kit-case-02
- Program: https://makecode.microbit.org/_RXCL9zU1pW5m
- Read on 2026-12-29. Not built or run on the real kit yet.
- On the site: `/admin/microbit/#line-following-car`, model, lesson and program in `frontend/src/admin/microbit/wonder/lineCar.js`.

## Parts and build

The parts of each step are in the model `[READ]`. The sensor is not in the drawings: it comes from the wiki's own
picture, which screws it under the gray H piece. Our step 6 adds it before the feet, while there is room.
`[INFERRED]` The feet are a little higher than the wheels, so the car leans forward by about 4 degrees.

## Program

Extension wukong `[READ]`. Start: house icon, pull-ups on P1 and P2. Then forever: 0 and 0 forward (-100, -100);
P1 0 and P2 1 right (-80, 0); P1 1 and P2 0 left (0, -80); 1 and 1 changes nothing.

- The shared program puts the three moves in functions (`Go_forward`, `Turn_right`, `Turn_left`). Our page shows the motor
  blocks in their place: fewer blocks, and the car does the same.
- `[INFERRED]` 0 means that the eye sees black. `[MEASURE]` it with the real sensor.

## Facts for the lesson

Barrett's driverless tow truck: https://www.mmh.com/article/lets_remember_mac_barrett_father_of_the_agv/Robotics,
https://en.wikipedia.org/wiki/Automated_guided_vehicle. Sources differ on the year and on where the wire was, so the
lesson says "in the 1950s" and "in a building".
