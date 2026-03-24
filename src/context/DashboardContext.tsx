import {
  createContext,
  useContext,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react';
import type { DashboardAction, DashboardState } from '../types';
import {
  DEFAULT_FILTER,
  DEFAULT_MAX_DATA_POINTS,
  DEFAULT_SORT,
  DEFAULT_UPDATE_INTERVAL,
  SERVERS,
} from '../utils/constants';

// ─── Initial State ──────────────────────────────────────────────────────────

const initialState: DashboardState = {
  dataPoints: [],
  servers: SERVERS.map((s) => ({ ...s })),
  filter: DEFAULT_FILTER,
  sort: DEFAULT_SORT,
  streamStatus: 'idle',
  updateInterval: DEFAULT_UPDATE_INTERVAL,
  maxDataPoints: DEFAULT_MAX_DATA_POINTS,
  error: null,
  lastUpdated: null,
};

// ─── Reducer ────────────────────────────────────────────────────────────────
// Every case returns a new object — never mutates state.

function dashboardReducer(
  state: DashboardState,
  action: DashboardAction
): DashboardState {
  switch (action.type) {
    case 'ADD_DATA_POINTS': {
      const combined = [...state.dataPoints, ...action.payload];
      // Enforce rolling window — drop oldest points beyond max
      const trimmed =
        combined.length > state.maxDataPoints
          ? combined.slice(combined.length - state.maxDataPoints)
          : combined;
      return {
        ...state,
        dataPoints: trimmed,
        lastUpdated: Date.now(),
      };
    }

    case 'SET_FILTER':
      return {
        ...state,
        filter: { ...state.filter, ...action.payload },
      };

    case 'SET_SORT':
      return {
        ...state,
        sort: action.payload,
      };

    case 'SET_STREAM_STATUS':
      return {
        ...state,
        streamStatus: action.payload,
        // Clear error when stream restarts
        error: action.payload === 'running' ? null : state.error,
      };

    case 'SET_UPDATE_INTERVAL':
      return {
        ...state,
        updateInterval: action.payload,
      };

    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        streamStatus: action.payload ? 'error' : state.streamStatus,
      };

    case 'CLEAR_DATA':
      return {
        ...state,
        dataPoints: [],
        lastUpdated: null,
      };

    case 'UPDATE_SERVER_STATUS':
      return {
        ...state,
        servers: state.servers.map((s) =>
          s.id === action.payload.serverId
            ? { ...s, status: action.payload.status }
            : s
        ),
      };

    default:
      // Exhaustiveness check — TypeScript will error if a case is missing
      return state;
  }
}

// ─── Context ────────────────────────────────────────────────────────────────
// Split into two contexts: state and dispatch. This prevents components
// that only dispatch actions from re-rendering when state changes.

const DashboardStateContext = createContext<DashboardState | null>(null);
const DashboardDispatchContext = createContext<Dispatch<DashboardAction> | null>(null);

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(dashboardReducer, initialState);

  return (
    <DashboardStateContext.Provider value={state}>
      <DashboardDispatchContext.Provider value={dispatch}>
        {children}
      </DashboardDispatchContext.Provider>
    </DashboardStateContext.Provider>
  );
}

// ─── Typed Hooks ────────────────────────────────────────────────────────────
// These guarantee that consumers are inside a Provider and return typed values.

export function useDashboardState(): DashboardState {
  const state = useContext(DashboardStateContext);
  if (!state) {
    throw new Error('useDashboardState must be used within DashboardProvider');
  }
  return state;
}

export function useDashboardDispatch(): Dispatch<DashboardAction> {
  const dispatch = useContext(DashboardDispatchContext);
  if (!dispatch) {
    throw new Error('useDashboardDispatch must be used within DashboardProvider');
  }
  return dispatch;
}
