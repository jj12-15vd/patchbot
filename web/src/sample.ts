import demo from '../fixtures/demo.json?raw';
import { parseReport } from './load';
import type { Report } from './types';

// The demo fixture uses fictional packages and advisories; callers must label it as a sample.
export function sampleReport(): Report {
  const result = parseReport(demo);
  if ('error' in result) throw new Error(`Bundled sample is invalid: ${result.error}`);
  return result.report;
}

export const wantsSample = (search: string) => new URLSearchParams(search).has('sample');
