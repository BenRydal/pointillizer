<div align="center">

# Pointillizer

**An interactive browser-based tool for applying pointillism to images and video**

[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](https://www.gnu.org/licenses/gpl-3.0)
[![Built with Svelte](https://img.shields.io/badge/Built%20with-Svelte-FF3E00?logo=svelte&logoColor=white)](https://svelte.dev)
[![p5.js](https://img.shields.io/badge/p5.js-ED225D?logo=p5.js&logoColor=white)](https://p5js.org)

[Live Demo](https://www.pointillizer.org) · [Watch Video](https://youtu.be/JizqVOjp73g) · [Report Bug](https://github.com/BenRydal/pointillizer/issues) · [Request Feature](https://github.com/BenRydal/pointillizer/issues)

![Pointillizer Demo](./static/cover.gif)

</div>

---

## About

Pointillizer is an open-source visualization tool that applies **pointillism**—a painting technique using distinct dots of color—to images and video in interactive, playful ways. Inspired by artists like Georges Seurat and Paul Signac, this tool transforms digital media into dynamic pointillist visualizations.

All processing happens locally in your browser. Your data stays on your device—nothing is uploaded or stored externally.

## Features

- **Browser-Based** — No installation required; runs entirely in your browser
- **Image & Video Support** — Apply pointillism to static images or video files
- **Real-Time Visualization** — Watch your media transform with adjustable parameters
- **Motion-Based Rendering** — Highlight movement in video with motion-sensitive dot placement
- **Frame Capture** — Save individual frames and compare them side-by-side
- **Customizable Parameters** — Control dot size, density, color sampling, and more
- **Privacy-First** — All processing happens locally on your device

## Getting Started

### Try It Online

Visit [pointillizer.org](https://www.pointillizer.org) to use the tool directly in your browser.

### Run Locally

#### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [Yarn](https://yarnpkg.com/) package manager

#### Installation

```bash
# Clone the repository
git clone https://github.com/BenRydal/pointillizer.git
cd pointillizer

# Install dependencies
yarn install

# Start the development server
yarn dev
```

The app will be available at `http://localhost:5173`

#### Available Scripts

| Command | Description |
|---------|-------------|
| `yarn dev` | Start development server |
| `yarn build` | Build for production |
| `yarn preview` | Preview production build |
| `yarn check` | Run TypeScript/Svelte type checking |
| `yarn lint` | Run ESLint |
| `yarn format` | Format code with Prettier |

## Tech Stack

- **Framework:** [Svelte 4](https://svelte.dev) + [SvelteKit 2](https://kit.svelte.dev)
- **Language:** [TypeScript 5](https://www.typescriptlang.org)
- **Canvas:** [p5.js](https://p5js.org)
- **Styling:** [Tailwind CSS](https://tailwindcss.com) + [DaisyUI](https://daisyui.com)
- **Build:** [Vite 5](https://vitejs.dev)

## Contributing

We welcome contributions! Whether you're fixing bugs, adding features, or improving documentation, your help is appreciated.

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

For bug reports and feature requests, please use the [Issues](https://github.com/BenRydal/pointillizer/issues) tab.

## Citation

If you use Pointillizer in your research, please cite:

> Shapiro, B.R., Silvis, D., & Hall, R. (2025). Visualization as Theory and Experience: Interactive Qualitative Data Visualization for the Learning Sciences. *Journal of the Learning Sciences*. https://doi.org/10.1080/10508406.2025.2537945

```bibtex
@article{shapiro2025visualization,
  title={Visualization as Theory and Experience: Interactive Qualitative Data Visualization for the Learning Sciences},
  author={Shapiro, Ben Rydal and Silvis, Deborah and Hall, Rogers},
  journal={Journal of the Learning Sciences},
  year={2025},
  doi={10.1080/10508406.2025.2537945}
}
```

## Acknowledgments

- **Developers:** Ben Rydal Shapiro, Deborah Silvis, Edwin Zhao, and contributors
- **Funding:** This work is supported by the National Science Foundation
- **Inspiration:** [Dan Shiffman](https://thecodingtrain.com) and the [p5.js community](https://p5js.org)
- **Sample Data:** Photography Project UK (rights remain with original creators)

## License

This project is licensed under the [GNU General Public License v3.0](./LICENSE).

---

<div align="center">

Made with care for researchers, educators, and creative coders

</div>
