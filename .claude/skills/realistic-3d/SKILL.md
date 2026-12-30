---
name: realistic-3d
description: How to make a Three.js 3D model or scene in this project look real instead of AI-made or toy-like - real CAD and scanned models with free licenses, photo studio light, worn materials, contact shading, real proportions, and the speed limits. Use whenever building, changing or checking a 3D scene or model for the Digital Signal decks or the website, when the user says a model looks AI, fake, plastic, cartoon or too simple, or asks for a realistic, professional or detailed 3D model. Not for the exact kit parts of Little Builders and micro:bit, which have their own skills.
---

# Realistic 3D

The user does not want 3D that "looks like AI". It looks like AI when things are made of smooth rounded
boxes and balls in bright flat colors, stand in even white light, and have no small parts, no wear and no
soft dark where they touch the floor.

## 1. Look for the real thing first

A real model beats every hand-built one. Before you build a shape, search in this order:

| Need | Source | License |
|---|---|---|
| Robots: arms, dogs, humanoids, grippers, drones | github.com/google-deepmind/mujoco_menagerie (CAD of the makers) | per folder, read its LICENSE |
| Props, plants, furniture, tools, electronics | api.polyhaven.com/assets?t=models | CC0 |
| Studio light (HDR) and surfaces | api.polyhaven.com, types hdris and textures | CC0 |

- Look at the picture of a model before you choose it. Search the full list by name; there are over 500.
- Use only CC0, MIT, BSD, Apache or CC-BY. Never a model without a clear license, and never one that needs a login.
- Write every file in `frontend/src/admin/digital-signal/models/LICENSES.txt` with its source and license
  text. That file is published with the models.
- Already there: robot-arm (UR10e), precise-arm (KUKA iiwa), gripper, humanoid (Unitree G1), robot-dog
  (Unitree Go2), camera, cardboard-box, plant, microwave, watch, studio.hdr, concrete floor.

Make them small with the two scripts in this folder. Run them in a temporary folder that has the packages
named at the top of each script:

    node convert-robot.mjs <model.xml> <out.glb> <triangles>     # MuJoCo robot, keeps the joints
    node pack-prop.mjs <in.gltf> <out.glb> <picture size> <triangles>

Budget: a robot 11,000 to 25,000 triangles and under 0.8 MB, a prop 5,000 to 14,000 and under 0.6 MB.

Use them in a scene: name the file in `models` of `createDeckScene`, then in `build(kit)`:

    const pet = kit.model(parent, 'robot-dog', { size: 2.3, turn: 0.5, pose: { FL_calf_joint: -1.8 } })
    pet.joints.FL_calf_joint(angle)      // in animate()
    pet.part('base')                     // a link, to hang something on

`three/robotArm.js` already has the inverse kinematics of the UR10e: `reach(turn, out, high)`.

Never model a person from capsules and balls. Use a real humanoid robot, or show the place without a person.

## 2. If you must build it, build it like the real product

- Open a photo or drawing of the real thing first. Take its proportions, then list its ten most visible
  small parts and make them: screws, seams, vents, fins, hinges, feet, cables, labels, buttons.
- Edges are small (about 2% of the size), not soft. `box` and `rod` in the kit already do this. Never make
  something rounder to make it look nicer.
- Draw a side view and extrude it, or turn a profile (LatheGeometry), before you stack boxes. See the cab
  of the truck, the motor and `tire` in deckScene.js.
- Soft things are not boxes: bend the points of a plane or a box. See the cloth and the milk pouch in
  robotHall.js.
- Print belongs on things: a canvas texture with the label, the pin names or the scale.
- Symbols such as a cloud or a shield are made as a sign maker would: cut acrylic with a metal rim. No
  clouds of balls.

## 3. Materials

- Most of a real machine is gray, white, black and metal. A brand color (orange, teal) goes on one or two
  painted parts, and is a little darker than on screen.
- Metal: metalness 0.85 to 1, roughness 0.3 to 0.45. Paint: metalness 0, roughness 0.35 to 0.5. Rubber and
  cloth: roughness 0.9 or more. Nothing gets roughness 0.
- `M` in the deck kit adds uneven shine and tone by itself. Glow is only for lamps, screens and signals.

## 4. Light and picture (already in deckScene.js; keep it)

- `studio.hdr` lights the scene, one sun gives the shadow. No hemisphere or extra point lights: they flatten.
- Contact shading (GTAOPass) at half size. Without it, things float.
- Neutral tone mapping, so the logo colors stay right. ACES made the screens gray and the orange yellow.
- The floor is pale and calm. A dark or busy floor takes all attention.

## 5. Speed

The limit is a teacher's laptop without its own graphics card, at 1920x1080. Aim for 30 frames a second
or more, measured in the real build. What cost the most, in this order: triangles in the shadow, the shadow map drawn once per pass
(`shadowMap.autoUpdate` must stay false), contact shading at full size. deckScene.js lowers the quality by
itself on a slow machine; do not count on that.

## 6. Check with your eyes

Take a picture of every `view` in the built site, at 1280x720 and on a phone, and ask for each one:

1. Would somebody take the main thing for a photo of a product at first sight? If not, which part gives it away?
2. Is there anything made of a plain box, ball or capsule in the front?
3. Does everything touch the floor, and do hands and tools touch what they hold?
4. Are labels readable, and is nothing hidden behind something else?
5. Does the slide text still say what the picture shows? Change the "In the model" line with the model.
