// shortcut: hand-synced with internal/model/model.go; generate from a JSON Schema if they drift.
// Go encodes empty slices as null, hence the `| null` on arrays.

export type Status = 'complete' | 'partial' | 'failed';
export type Priority = 'high' | 'review' | 'manual_review';
export type ImportState = 'detected' | 'not_detected_in_scanned_files' | 'unknown';

export interface Stage { status: string; message?: string }
export interface Warning { stage: string; code: string; message: string }

export interface DependencyContext {
  production: boolean; development: boolean; optional: boolean; peer: boolean; unknown: boolean;
}

export interface Package {
  id: string; name: string; version: string; location: string; direct: boolean;
  context: DependencyContext; dependency_path: string[] | null; queryable: boolean;
}

export interface Edge { from: string; to: string; name: string; type: string; valid: boolean; error?: string }

export interface Import {
  specifier: string; package_name: string; node_id: string; file: string; line: number;
  kind: string; type_only: boolean;
}

export interface Coverage {
  packages: number; extraneous: number; unqueryable: number; scanned_files: number;
  skipped_files: number; queried_versions: number; failed_queries: number; withdrawn_advisories: number;
}

export interface Analysis {
  schema_version: number; inventory_mode: string; stages: Record<string, Stage> | null;
  packages: Package[] | null; edges?: Edge[] | null; coverage: Coverage; warnings: Warning[] | null;
}

export interface SeverityEvidence { type: string; value: string; source: string }
export interface Reference { type: string; url: string }
export interface AffectedRange { type: string; events: Record<string, string>[] | null }
export interface Affected { name: string; ecosystem: string; ranges: AffectedRange[] | null; versions: string[] | null }

export interface Advisory {
  id: string; aliases: string[] | null; summary: string; severity: string;
  severity_evidence: SeverityEvidence[] | null; affected: Affected[] | null;
  references: Reference[] | null; withdrawn?: string;
}

export interface Finding {
  package: Package; advisory: Advisory; import_state: ImportState; imports: Import[] | null;
  affected_function_reachability: string; priority: Priority; context_order: number;
  rule_ids: string[] | null; reasons: string[] | null; limitations: string[] | null;
}

export interface Report {
  schema_version: number; rules_version: string; scanned_at: string; target: string;
  status: Status; analysis: Analysis; findings: Finding[] | null; errors: Warning[] | null;
}
