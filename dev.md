# Developer Quick Start

## Setup

```bash
make install
```

Install Node.js 18+ if not already installed.

## Running the App

```bash
make dev
```

Opens browser at `http://localhost:5173` with hot reload.

## Building for Production

```bash
make build
```

Outputs optimized files to `dist/` for deployment.

## Project Structure

```
src/
├── core/              # Shared control logic (all phases use)
│   ├── controlEngine.js
│   └── constants.js
├── dashboard/         # Shared UI components
│   ├── Dashboard.jsx
│   ├── ControlPanel.jsx
│   ├── MetricsPanel.jsx
│   ├── SalinityGraph.jsx
│   └── LogPanel.jsx
├── phases/            # Phase adapters (swappable)
│   ├── SimulatorPhase.jsx (Phase 1 - Working)
│   ├── HardwarePhase.jsx  (Phase 2 - TODO)
│   └── RealFarmPhase.jsx  (Phase 3 - TODO)
└── App.jsx            # Main app with phase selector
```

## How It Works

1. **User adjusts scenario** (sliders in Dashboard)
2. **Phase adapter** receives input
3. **Control engine** runs business logic
4. **Dashboard** displays metrics in real-time

Same control logic runs everywhere (simulator, Arduino, cloud).

## Useful Commands

| Command | Purpose |
|---------|---------|
| `make dev` | Start dev server |
| `make build` | Build for production |
| `make clean` | Remove dependencies |
| `make format` | Format code |
| `make audit` | Check vulnerabilities |

## Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool
- **Chart.js** - Graphs
- **Three.js** - 3D (optional, Phase 1)

## Next: Phase 2

To add hardware integration:
1. Implement Web Serial API in `HardwarePhase.jsx`
2. Add Arduino firmware in `arduino/` folder
3. Connect to same control engine logic

Same dashboard, different data source.

## Questions?

Check `README.md` for full architecture details.
