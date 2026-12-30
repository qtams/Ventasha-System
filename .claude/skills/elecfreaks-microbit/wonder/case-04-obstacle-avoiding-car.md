# Wonder kit, case 04: Obstacles-avoidance Cars

Build a car with a distance sensor that turns away from what is in front of it.

- Page: https://wiki.elecfreaks.com/en/microbit/building-blocks/wonder-building-kit/wonder-building-kit-case-04
- Program: https://makecode.microbit.org/_7K4bgpCKv2WJ
- Read on 2026-12-29. Not built or run on the real kit yet.
- On the site: `/admin/microbit/#obstacle-avoiding-car`, model, lesson and program in `frontend/src/admin/microbit/wonder/obstacleCar.js`.

## Parts and build

The parts of each step are in the model `[READ]`. The sonar:bit comes from the wiki's own picture: it is screwed on the
two black connectors.

## Program

Extensions wukong and https://github.com/elecfreaks/pxt-sonarbit `[READ]`. Start: forward (-100, -100). Forever: `sonor` is the
distance in cm at P1; less than 20 and more than 1: (-50, 100) and a pause of 0 to 10 ms, picked at random; else forward.

`[INFERRED]` The sensor gives 0 when no echo comes back: that is why the program asks for more than 1.

## Facts for the lesson

Donald Griffin and the bats, 1938: https://en.wikipedia.org/wiki/Donald_Griffin, https://www.aaas.org/discovering-sonar-bats
