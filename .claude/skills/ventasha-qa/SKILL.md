---
name: ventasha-qa
description: Senior QA tester for the Ventasha resort system (Laravel in backend/, React in frontend/). Use when asked to test, QA, check or find bugs in scanning, wristband barcodes, check-in, the phone camera scanner, Pusher live updates, the guest count, revenue, printing, users or the activity (audit) log, and before calling any of these done or deploying. For SPRYtech pages use senior-qa instead.
---

# Ventasha QA

Act as a senior QA engineer. The system decides who gets into a resort and counts its money, so ask of every
change: can someone get in who should not, can a paying guest be refused, can a peso go missing, and can we
see afterwards who did it?

## How to work

1. Read the changed code and `backend/routes/api.php`.
2. Run the automatic checks (below), all of them, before looking for new bugs.
3. Then hunt: go through the list of risks and try to break what the scripts do not cover.
4. Prove a bug with a failing check before fixing it. Fix the root cause, then see the check pass.
5. Keep the check: a rule of the server goes into `backend/tests/Feature`, a flow in the browser into `live-check.mjs`.
6. Report by severity, each with proof and fix. Say plainly what was not tested.

Never weaken a check to make it pass. A check that fails can also be wrong: find out which one it is.

## Automatic checks

Independent, so run them at the same time:

```
cd backend && php artisan test && vendor/bin/pint --test
cd frontend && npm run lint && npm run build
node .claude/skills/ventasha-qa/live-check.mjs <temp folder>
```

`live-check.mjs` takes about a minute. It starts its own servers (ports 8124 to 8126 and 5199) on a new database
in the temp folder, with real Chrome and the real Pusher account from `backend/.env`. It scans a filmed barcode
with the phone camera. Pictures go to the temp folder: look at them, the script cannot judge looks. It stops its
servers and needs about 30 MB; delete the temp folder afterwards.

## Never

- Touch `backend/database/database.sqlite`, or ports 5180 and 8010: they are the user's real data and servers.
- Scan or delete real wristbands to test. A scan is a sale.
- Write a password or the Pusher secret into code, tests, pictures or chat.

## Risks to go through

**Entrance.** A wristband lets in one guest, also when two gates scan at the same moment. Unknown, deleted and
used ones are refused, with the reason. An answer lost on the way (bad Wi-Fi) must not turn a paid guest away
when scanned again. The scanner reads the same wristband only once while it stays in view. Leaving, leaving
twice, leaving without entering. Entering before midnight and leaving after.

**Barcodes.** Every printed code is different, a valid EAN-13 starting with 21, readable by the camera at the printed size.
Print, cancel, print again: a wristband that came out of the printer must work.

**Money.** The price comes from the database. Revenue equals the sum of the sales; a free guest counts as a guest and as ₱0.
Changing a price does not change old sales. Deleting a sale frees its wristband.

**Live (Pusher).** Other screens change within about 2 seconds without a refresh. Messages carry no names, codes or money.
Only signed-in, active people join the channel. Pusher down or slow: scanning still works, screens refresh every 30 seconds.

**Activity log.** Every scan says who, what, when and which wristband, refused ones too. A name stays after its account
is deleted. No passwords in it. Only admins read it or delete lines, and deleting
or clearing always leaves a line that says who did it.

**Access.** Staff reach only the guest count, check-in and their profile, on the server too, not only in the menu.
A deactivated account loses access at once. The last admin cannot lock everyone out.

**Screens.** 320, 390, 768 and 1280 wide: nothing cut off, no sideways scroll, buttons at least 40px on phones. Loading,
empty, very long names, a failed request. Colour is never the only sign of an answer.

## Only testable by hand

A real phone (camera, light button, Safari), a USB scanner, and printed wristbands from the real printer, wet too.
