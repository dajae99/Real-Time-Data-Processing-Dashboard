import { ErrorBoundary } from './components/ErrorBoundary';
import { StreamControls } from './components/StreamControls';
import { MetricsCards } from './components/MetricsCards';
import { RealtimeChart } from './components/RealtimeChart';
import { ServerStatus } from './components/ServerStatus';
import { FilterPanel } from './components/FilterPanel';
import { DataTable } from './components/DataTable';
import { ExportButton } from './components/ExportButton';

export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__left">
          <h1 className="app-header__title">Real-Time Processing Dashboard</h1>
          <p className="app-header__subtitle">Infrastructure monitoring & analytics</p>
        </div>
        <div className="app-header__right">
          <ExportButton />
          <StreamControls />
        </div>
      </header>

      <main className="dashboard">
        {/* Top: Aggregated Metrics */}
        <ErrorBoundary>
          <section className="dashboard__section">
            <MetricsCards />
          </section>
        </ErrorBoundary>

        {/* Middle: Chart + Server Status */}
        <div className="dashboard__row">
          <ErrorBoundary>
            <section className="dashboard__section dashboard__section--chart">
              <RealtimeChart />
            </section>
          </ErrorBoundary>

          <ErrorBoundary>
            <section className="dashboard__section dashboard__section--servers">
              <ServerStatus />
            </section>
          </ErrorBoundary>
        </div>

        {/* Bottom: Filters + Data Table */}
        <div className="dashboard__row">
          <ErrorBoundary>
            <aside className="dashboard__section dashboard__section--filters">
              <FilterPanel />
            </aside>
          </ErrorBoundary>

          <ErrorBoundary>
            <section className="dashboard__section dashboard__section--table">
              <DataTable />
            </section>
          </ErrorBoundary>
        </div>
      </main>
    </div>
  );
}
