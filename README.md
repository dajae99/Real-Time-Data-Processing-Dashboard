# Real-Time Data Processing Dashboard

A production-quality React dashboard that simulates real-time server infrastructure monitoring. Built to demonstrate advanced React patterns, performance optimization, and clean architecture.

![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)
![React](https://img.shields.io/badge/React-19.x-61DAFB)
![Vite](https://img.shields.io/badge/Vite-6.x-646CFF)

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:5173`, click **Start** to begin the real-time data stream.

## Architecture

### Why Context + useReducer over Redux?

This project uses React Context with `useReducer` instead of Redux for several reasons:

1. **Right-sized complexity** — The state shape is a single domain (dashboard metrics). Redux's middleware, action creators, and store configuration add overhead without proportional benefit for this scope.
2. **Split context pattern** — State and dispatch live in separate contexts (`DashboardStateContext` / `DashboardDispatchContext`). Components that only dispatch actions (like `StreamControls`) don't re-render when state changes.
3. **Type safety for free** — TypeScript discriminated unions on `DashboardAction` give exhaustive switch checking in the reducer without any library boilerplate.
4. **Zero dependencies** — No additional runtime cost. The entire state management layer is ~120 lines.

**When to reach for Redux/Zustand:** If this grew to multiple domains (auth, routing, notifications) or needed middleware (async thunks, logging, persistence), an external store would make more sense.

### Folder Structure

```
src/
├── types/          # TypeScript interfaces and type definitions
│   └── index.ts    # Domain types, action types, filter/sort configs
├── utils/          # Pure functions — no React, no side effects
│   ├── constants.ts    # Server config, thresholds, defaults
│   ├── dataGenerator.ts # Simulated telemetry with realistic patterns
│   └── transforms.ts   # Filter, sort, aggregate, CSV export
├── context/        # React Context + Reducer (state management layer)
│   └── DashboardContext.tsx
├── hooks/          # Custom hooks (business logic layer)
│   ├── useDataStream.ts    # Stream lifecycle management
│   ├── useFilteredData.ts  # Memoized filter + sort pipeline
│   ├── useMetrics.ts       # Aggregated metrics + chart data
│   └── useDebounce.ts      # Generic debounce utility
├── components/     # UI components (presentation layer)
│   ├── ErrorBoundary.tsx   # Error boundary with recovery
│   ├── StreamControls.tsx  # Start/pause/stop + speed control
│   ├── MetricsCards.tsx    # Summary metric cards with thresholds
│   ├── RealtimeChart.tsx   # Line chart with metric toggles
│   ├── ServerStatus.tsx    # Server fleet health indicators
│   ├── FilterPanel.tsx     # Filter sliders + sort controls
│   ├── DataTable.tsx       # Virtualized data table
│   └── ExportButton.tsx    # CSV export
├── styles/
│   └── index.css           # Design system + component styles
├── App.tsx         # Layout composition with error boundaries
└── main.tsx        # Entry point with Provider setup
```

### Separation of Concerns

The codebase follows a strict layered architecture:

| Layer | Location | Responsibility |
|-------|----------|---------------|
| **Types** | `types/` | Data shape contracts — shared across all layers |
| **Utils** | `utils/` | Pure transformation functions — no React dependency |
| **State** | `context/` | Centralized state with immutable reducer updates |
| **Logic** | `hooks/` | Business rules, data pipeline, side effect management |
| **UI** | `components/` | Rendering only — delegates all logic to hooks |

## Performance Optimizations

### 1. Memoized Computation Pipeline

```
Raw Data → useMemo(filter) → useMemo(sort) → useMemo(aggregate) → Render
```

Each stage only recomputes when its specific inputs change. Filtering 200 points doesn't trigger re-aggregation unless filter results actually differ.

### 2. React.memo on Every Component

All components are wrapped in `React.memo`. Combined with `useCallback` for handler stability, this ensures components only re-render when their actual props change.

### 3. Split Context (State vs Dispatch)

Components that only call `dispatch` (e.g., `StreamControls`, `ExportButton`) subscribe to the dispatch context only — they don't re-render on every data update.

### 4. Virtualized Table

The `DataTable` uses `react-window` to render only visible rows (~12 of 200+). This eliminates DOM node thrashing during rapid updates.

### 5. Chart Animation Disabled

Recharts animations are explicitly disabled (`isAnimationActive={false}`) because animating 60+ data points every second would cause frame drops and compound latency.

### 6. Debounced Filter Inputs

Range sliders use `useDebounce(300ms)` — the expensive filter pipeline only runs after the user stops adjusting, not on every pixel of slider movement.

### 7. Rolling Window

The reducer enforces a maximum of 200 data points. Older points are dropped when new ones arrive, keeping memory bounded and preventing GC pressure.

## Data Flow

```
                     ┌─────────────────────┐
                     │   setInterval (1s)   │
                     │   generateBatch()    │
                     └──────────┬──────────┘
                                │ DataPoint[]
                                ▼
                     ┌─────────────────────┐
                     │   useReducer        │
                     │   ADD_DATA_POINTS   │
                     │   (immutable append) │
                     └──────────┬──────────┘
                                │
              ┌─────────────────┼─────────────────┐
              ▼                 ▼                  ▼
     ┌────────────────┐ ┌────────────┐  ┌─────────────────┐
     │ useFilteredData│ │ useMetrics │  │ ServerStatus    │
     │ filter → sort  │ │ aggregate  │  │ (reads servers) │
     │ (memoized)     │ │ + chart    │  └─────────────────┘
     └───────┬────────┘ └─────┬──────┘
             ▼                ▼
     ┌──────────────┐ ┌──────────────┐
     │  DataTable   │ │ RealtimeChart│
     │ (virtualized)│ │ MetricsCards │
     └──────────────┘ └──────────────┘
```

## Scalability Considerations

1. **WebSocket-ready**: Replace `useDataStream`'s `setInterval` with a WebSocket connection — the reducer and downstream pipeline don't change.
2. **Code splitting**: Each section (`RealtimeChart`, `DataTable`) is independently wrapped in `ErrorBoundary` and could be lazy-loaded with `React.lazy`.
3. **Worker offloading**: The pure functions in `utils/transforms.ts` can run in a Web Worker for datasets >10K points without touching component code.
4. **Multiple dashboards**: The `DashboardProvider` is composable — wrap different sections in different providers for independent state.
5. **Backend integration**: Types in `types/index.ts` map directly to common monitoring APIs (Prometheus, Datadog). The `DataPoint` interface would need minimal adaptation.

## Testing Approach

The architecture enables focused, isolated testing at each layer:

```
src/__tests__/
├── utils/
│   ├── transforms.test.ts     # Pure function tests — no React needed
│   ├── dataGenerator.test.ts  # Validation, edge cases
│   └── constants.test.ts      # Threshold sanity checks
├── hooks/
│   ├── useDataStream.test.ts  # Timer lifecycle, cleanup verification
│   ├── useFilteredData.test.ts # Filter/sort correctness
│   └── useDebounce.test.ts    # Timing behavior
└── components/
    ├── MetricsCards.test.tsx   # Threshold-based rendering
    ├── DataTable.test.tsx      # Virtualization, empty states
    └── ErrorBoundary.test.tsx  # Error capture and recovery
```

**Strategy:**
- **Utils**: Standard unit tests with Jest/Vitest. No mocking needed — pure inputs/outputs.
- **Hooks**: `@testing-library/react-hooks` with a wrapper Provider. Test state transitions, not implementation.
- **Components**: `@testing-library/react` for behavior verification. Test what users see, not internal state.
- **Integration**: A small set of tests that render `App` with `DashboardProvider` and verify the full data flow from stream start to chart render.

## Tech Stack

| Library | Purpose |
|---------|---------|
| React 19 | UI framework |
| TypeScript 5 | Type safety |
| Vite 6 | Build tooling |
| Recharts | Chart visualization |
| react-window | List virtualization |

## License

MIT
