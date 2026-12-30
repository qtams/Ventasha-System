# Wonder kit, case 07: Basketball Counter

Build a basket that counts every ball that falls through it.

- Page: https://wiki.elecfreaks.com/en/microbit/building-blocks/wonder-building-kit/wonder-building-kit-case-07
- Program: https://makecode.microbit.org/_hueHXycJJgv1
- Read on 2026-12-29. Not built or run on the real kit yet.
- On the site: `/admin/microbit/#basketball-counter`, model, lesson and program in `frontend/src/admin/microbit/wonder/basketball.js`.

## Parts and build

The parts of each step are in the model `[READ]`.
The place of the sonar:bit comes from the photos of the wiki: screwed to the back of the rear yellow beam, two holes apart, with
its eyes to the front. A white L beam is a part of its own (`L5W`). The ball is not in the box: `BBL` is about 4 holes wide.

## Program

Extensions wukong and https://github.com/elecfreaks/pxt-sonarbit `[READ]`. Start: `i` is 0, show it. Forever: `p` is the distance in cm
at P1; more than 0 and less than 6: change `i` by 1, show it, pause 200 ms. The wiki says that the count can be wrong and that
the distance has to be tried out.

## Facts for the lesson

James Naismith, December 1891, peach baskets, a soccer ball, a hoop at 10 feet (3.05 m):
https://www.smithsonianmag.com/smart-news/how-a-college-gym-teacher-in-massachusetts-invented-a-new-sport-to-keep-his-students-entertained-and-fit-during-the-frigid-winter-180985651/,
https://www.history.com/articles/how-a-canadian-invented-basketball
