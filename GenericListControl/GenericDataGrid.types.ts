import * as React from "react";

/**
 * Describes one column of the grid.
 * T is the shape of a single row (e.g. an Absence or a MandatoryWorkingDay).
 */
export interface ColumnDef<T> {
  /** Unique key. If it matches a property on T, that value is used for the
   *  default search/sort behaviour. Doesn't have to exist on T (e.g. a
   *  "status" column built from a code field). */
  key: string;
  /** Column header label. */
  label: string;
  /** Custom cell renderer. If omitted, the raw value at row[key] is shown. */
  render?: (row: T) => React.ReactNode;
  /** Plain-text value used by the search box for this column. If omitted,
   *  falls back to render()'s text content / row[key]. Provide this whenever
   *  render() returns a badge/pill so search still matches on the label. */
  searchValue?: (row: T) => string;
  /** Exclude this column from the "search all columns" filter. */
  excludeFromSearch?: boolean;
  /** CSS width, e.g. "160px" or "1fr". */
  width?: string;
}

export interface TabDef<T> {
  key: string;
  label: string;
  /** Return true to keep the row when this tab is active. Ignored if
   *  subTabs is set — the active sub-tab's filter is used instead. */
  filter: (row: T) => boolean;
  disabled?: boolean;
  /** Optional second-level pills shown under this tab once it's active
   *  (e.g. "Previous Years" -> 2026 / 2025 / 2024). The first sub-tab is
   *  selected by default whenever the parent tab becomes active. */
  subTabs?: TabDef<T>[];
}

export interface GenericDataGridProps<T> {
  title: string;
  data: T[];
  columns: ColumnDef<T>[];
  /** Must return a stable unique id for the row (used for checkbox state / React keys). */
  getRowId: (row: T, index: number) => string;

  tabs?: TabDef<T>[];
  defaultTabKey?: string;

  onEdit?: (row: T) => void;
  onDelete?: (row: T) => void;
  /** Called with the full set of currently-selected rows whenever selection changes. */
  onSelectionChange?: (rows: T[]) => void;

  searchPlaceholder?: string;
  pageSizeOptions?: number[];
  defaultPageSize?: number;

  /** Shown instead of the table when data is empty (after filtering). */
  emptyLabel?: string;
}
