import { useState } from 'react';
import { Compare } from './components/Compare';
import { DependencyTree } from './components/DependencyTree';
import { Findings } from './components/Findings';
import { StatusBanner } from './components/StatusBanner';
import { Warnings } from './components/Warnings';
import { parseReport } from './load';
import { sampleReport, wantsSample } from './sample';
import type { Report } from './types';

// Reports are read in the browser only; nothing is uploaded.
function ReportInput({ label, onLoad }: { label: string; onLoad: (r: Report | null) => void }) {
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const read = async (file: File | undefined) => {
    if (!file) return;
    const result = parseReport(await file.text());
    setName(file.name);
    setError('error' in result ? result.error : '');
    onLoad('report' in result ? result.report : null);
  };
  return (
    <div className="drop" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); read(e.dataTransfer.files[0]); }}>
      <label>{label} <input type="file" accept=".json,application/json" onChange={(e) => read(e.target.files?.[0])} /></label>
      <span className="muted"> or drop a file here{name && ` · ${name}`}</span>
      {error && <p className="banner banner-error" role="alert">{error}</p>}
    </div>
  );
}

export default function App({ search = window.location.search }: { search?: string }) {
  const [view, setView] = useState<'report' | 'compare'>('report');
  const [isSample, setIsSample] = useState(() => wantsSample(search));
  const [report, setReport] = useState<Report | null>(() => (isSample ? sampleReport() : null));
  const loadFile = (r: Report | null) => { setIsSample(false); setReport(r); };
  const loadSample = () => { setIsSample(true); setReport(sampleReport()); };
  const [older, setOlder] = useState<Report | null>(null);
  const [newer, setNewer] = useState<Report | null>(null);

  return (
    <main>
      <header>
        <h1>PatchBot report viewer</h1>
        <p className="muted">Find and prioritize npm dependency vulnerabilities. Create a report with <code>patchbot scan --format json &lt;path&gt; &gt; report.json</code>.</p>
        <nav aria-label="View">
          <button aria-pressed={view === 'report'} onClick={() => setView('report')}>Report</button>
          <button aria-pressed={view === 'compare'} onClick={() => setView('compare')}>Compare two reports</button>
        </nav>
      </header>
      {view === 'report' ? (
        <>
          <ReportInput label="Report" onLoad={loadFile} />
          <button onClick={loadSample}>Load sample report</button>
          {report && (
            <>
              {isSample && <p className="banner banner-warn">Sample report with fictional packages and advisories. Run patchbot on your project for real results.</p>}
              <StatusBanner report={report} />
              <Warnings errors={report.errors} warnings={report.analysis.warnings} />
              <Findings report={report} />
              <DependencyTree report={report} />
            </>
          )}
        </>
      ) : (
        <>
          <ReportInput label="Older report" onLoad={setOlder} />
          <ReportInput label="Newer report" onLoad={setNewer} />
          {older && newer && <Compare older={older} newer={newer} />}
        </>
      )}
    </main>
  );
}
