English | [日本語](README.md)

# Physarum

A simulation of tens of thousands of agents that mimic slime mold.\
Each agent reads the strength of the trail (pheromone) ahead and turns toward the stronger side as it moves.\
By leaving trail of their own, they form networks and cell-like patterns.


- **Try it in your browser**
  - [lab.elekibear.com/en/demos/physarum/](https://lab.elekibear.com/en/demos/physarum/)

![2D](docs/images/2d.png)

**2D** — Slime pulled into a network

## Features

- **Basics**
  - Behavior presets: network, ring, bloom, cells, fine veins
  - Drag to drop food (trail)
- **3D**
  - Agents move in a box of voxels, reading five spots: front, up, down, left and right
  - Presets: 3D network, sphere in (drag to turn the camera)
  - View: points, mesh
- **Parameters**
  - Sensor angle and distance, turn angle, step size, deposit, fade and spread
  - Field size: 256×144 / 384×216 / 512×288
  - Colors: yellow slime, cyber, mycelium, black and white

## Tech stack

- React 19
- TypeScript
- Vite
- Three.js
- Vitest
- Prettier

## Getting started

**Requirements**

- [Node.js](https://nodejs.org/) 22.12 or later

Run these commands in the repository folder.

```bash
npm install
npm run dev
```

Open the URL shown (usually `http://localhost:5173/`) in your browser.

Press "JA | EN" at the top right, or add `?lang=en` to the URL, to switch to English.

## Folders

```
src/
  core/      The slime logic. Start reading here
  data/      Movement presets
  view2d/    The 2D screen
  ui/        Shared screen parts
  shared/    Keyboard, language and colors
tests/       Tests
```

## Where to read

The slime logic is in `src/core/`. It doesn't depend on any framework or library, so reading it shows how it all works.

1. **[`src/core/physarum.ts`](src/core/physarum.ts)** — read the trail at 3 points → turn → move and leave trail → spread and fade the whole field
2. **[`src/core/params.ts`](src/core/params.ts)** — parameters (sensor angle and distance, turn angle, step size and more)
3. **[`src/data/presets.ts`](src/data/presets.ts)** — movement presets (Network, Ring, Bloom, Cells, Veins)
4. **[`src/shared/palette.ts`](src/shared/palette.ts)** — the table that turns trail strength into color
5. **[`src/view2d/scene/useSimScene.ts`](src/view2d/scene/useSimScene.ts)** — draws the field

One agent reads the trail at the front-left, front and front-right, and decides where to turn.\
The core is this branch (inside `step`).

```ts
if (front > left && front > right) {
  // Front is the strongest: keep going straight
} else if (front < left && front < right) {
  // Both sides are stronger: turn to a random side
  next += sim.random() < 0.5 ? turnAngle : -turnAngle;
} else if (left > right) {
  next += turnAngle; // left is stronger
} else if (right > left) {
  next -= turnAngle; // right is stronger
}
```

After turning, the agent moves one step and adds `deposit` of trail to the cell it lands on.\
When all agents have moved, `diffuseAndDecay` works on the whole field.\
It mixes each cell with the average of its 3 × 3 neighbors (`diffuse`) and fades it a little (`decay`).

```ts
scratch[here + col] = (trail[here + col] * keep + (sum / 9) * params.diffuse) * fade;
```

Because the trail spreads, agents notice the trail of others more easily.\
More spread makes thicker lines; more fade makes thinner ones.\
The edges of the field are connected: an agent that leaves on one side comes back on the other.

## References

- Jeff Jones, "Characteristics of pattern formation and evolution in approximations of Physarum transport networks", *Artificial Life* 16 (2010)
- Sage Jenson, "Physarum" (sagejenson.com)

## Documents

- [Code guide](docs/code_guide.md) (Japanese) — rules for changing the code

## License

See [LICENSE](LICENSE).
