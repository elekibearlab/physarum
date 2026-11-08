English | [日本語](README.md)

# Physarum

A simulation of tens of thousands of agents that mimic slime mold.\
Each agent reads the trail ahead on the left, front and right, turns toward the stronger side, moves, and leaves its own trail. The trail spreads and fades. That alone produces networks and cell-like patterns.\


- **Try it in your browser**
  - [lab.elekibear.com/en/demos/physarum/](https://lab.elekibear.com/en/demos/physarum/)

![2D](docs/images/2d.png)

**2D** — Slime pulled into a network

## Features

- **Basics**
  - Behavior presets: network, ring, bloom, cells, fine veins
  - Drag to drop food (trail)
- **Parameters**
  - Sensor angle and distance, turn angle, step size, deposit, decay and diffuse
  - Dish size: 256×144 / 384×216 / 512×288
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

## Reading the code

See [docs/code_guide.md](docs/code_guide.md) for the folder layout and a reading order (in Japanese).

## License

See [LICENSE](LICENSE).
