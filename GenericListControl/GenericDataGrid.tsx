import * as React from "react";
import { GenericDataGridProps } from "./GenericDataGrid.types";
import "./GenericDataGrid.css";

const EditIcon: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <circle cx="12" cy="12" r="10" />
    <path d="M9.5 8.5l5 3.5-5 3.5v-7z" fill="currentColor" stroke="none" />
  </svg>
);

const DeleteIcon: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M4 7h16" strokeLinecap="round" />
    <path d="M9 7V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V7" />
    <path d="M6 7l1 13a1.5 1.5 0 0 0 1.5 1.4h7a1.5 1.5 0 0 0 1.5-1.4L18 7" />
  </svg>
);

function getCellText<T>(row: T, key: string): string {
  const raw = (row as unknown as Record<string, unknown>)[key];
  if (raw === null || raw === undefined) return "";
  return String(raw);
}

export function GenericDataGrid<T>(props: GenericDataGridProps<T>) {
  const {
    title,
    data,
    columns,
    getRowId,
    tabs,
    defaultTabKey,
    onEdit,
    onDelete,
    onSelectionChange,
    searchPlaceholder = "Search",
    pageSizeOptions = [10, 20, 30],
    defaultPageSize = 10,
    emptyLabel = "No records found",
  } = props;

  const [activeTab, setActiveTab] = React.useState<string | undefined>(
    defaultTabKey ?? tabs?.[0]?.key
  );
  const activeTabDef = tabs?.find((t) => t.key === activeTab);

  const [activeSubTab, setActiveSubTab] = React.useState<string | undefined>(
    activeTabDef?.subTabs?.[0]?.key
  );

  // whenever the top-level tab changes, default into its first sub-tab (if any)
  React.useEffect(() => {
    setActiveSubTab(activeTabDef?.subTabs?.[0]?.key);
  }, [activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  const [search, setSearch] = React.useState("");
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(defaultPageSize);

  // 1. tab filter (falls through to the active sub-tab's filter when present)
  const tabFiltered = React.useMemo(() => {
    if (!activeTabDef) return data;
    if (activeTabDef.subTabs && activeTabDef.subTabs.length > 0) {
      const sub = activeTabDef.subTabs.find((s) => s.key === activeSubTab) ?? activeTabDef.subTabs[0];
      return data.filter(sub.filter);
    }
    return data.filter(activeTabDef.filter);
  }, [data, activeTabDef, activeSubTab]);

  // 2. search filter across every non-excluded column
  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return tabFiltered;
    return tabFiltered.filter((row) =>
      columns.some((col) => {
        if (col.excludeFromSearch) return false;
        const text = col.searchValue ? col.searchValue(row) : getCellText(row, col.key);
        return text.toLowerCase().includes(q);
      })
    );
  }, [tabFiltered, search, columns]);

  // reset to page 1 whenever the visible set changes shape
  React.useEffect(() => {
    setPage(1);
  }, [search, activeTab, data.length]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageRows = React.useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  const pageRowIds = pageRows.map((r, i) => getRowId(r, i));
  const allOnPageSelected = pageRowIds.length > 0 && pageRowIds.every((id) => selected.has(id));

  const emitSelection = (nextIds: Set<string>) => {
    setSelected(nextIds);
    if (onSelectionChange) {
      const idToRow = new Map(filtered.map((r, i) => [getRowId(r, i), r]));
      onSelectionChange(Array.from(nextIds).map((id) => idToRow.get(id)).filter(Boolean) as T[]);
    }
  };

  const toggleRow = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    emitSelection(next);
  };

  const toggleAllOnPage = () => {
    const next = new Set(selected);
    if (allOnPageSelected) {
      pageRowIds.forEach((id) => next.delete(id));
    } else {
      pageRowIds.forEach((id) => next.add(id));
    }
    emitSelection(next);
  };

  return (
    <div className="gdg-root">
      <div className="gdg-header">
        <div className="gdg-title">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="3" y="4" width="18" height="17" rx="2" />
            <path d="M3 9h18M8 3v3M16 3v3" strokeLinecap="round" />
          </svg>
          <span>{title}</span>
        </div>

        <div className="gdg-header-right">
          {tabs && (
            <div className="gdg-tabs">
              {tabs.map((t) => (
                <button
                  key={t.key}
                  disabled={t.disabled}
                  className={`gdg-tab${activeTab === t.key ? " active" : ""}`}
                  onClick={() => setActiveTab(t.key)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}
          {activeTabDef?.subTabs && (
            <div className="gdg-subtabs">
              {activeTabDef.subTabs.map((s) => (
                <button
                  key={s.key}
                  className={`gdg-subtab${activeSubTab === s.key ? " active" : ""}`}
                  onClick={() => setActiveSubTab(s.key)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}
          <div className="gdg-search">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.3-4.3" strokeLinecap="round" />
            </svg>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={searchPlaceholder}
            />
          </div>
        </div>
      </div>

      <div className="gdg-table-wrap">
        <table className="gdg-table">
          <thead>
            <tr>
              <th className="gdg-col-check">
                <input type="checkbox" checked={allOnPageSelected} onChange={toggleAllOnPage} />
              </th>
              {columns.map((col) => (
                <th key={col.key} style={{ width: col.width }}>
                  {col.label}
                </th>
              ))}
              <th className="gdg-col-actions" />
            </tr>
          </thead>
          <tbody>
            {pageRows.length === 0 && (
              <tr>
                <td colSpan={columns.length + 2} className="gdg-empty">
                  {emptyLabel}
                </td>
              </tr>
            )}
            {pageRows.map((row, i) => {
              const id = getRowId(row, i);
              return (
                <tr key={id}>
                  <td className="gdg-col-check">
                    <input
                      type="checkbox"
                      checked={selected.has(id)}
                      onChange={() => toggleRow(id)}
                    />
                  </td>
                  {columns.map((col) => (
                    <td key={col.key}>{col.render ? col.render(row) : getCellText(row, col.key)}</td>
                  ))}
                  <td className="gdg-col-actions">
                    <div className="gdg-actions">
                      {onEdit && (
                        <button className="gdg-icon-btn" title="Edit" onClick={() => onEdit(row)}>
                          <EditIcon />
                        </button>
                      )}
                      {onDelete && (
                        <button className="gdg-icon-btn" title="Delete" onClick={() => onDelete(row)}>
                          <DeleteIcon />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="gdg-footer">
        <div className="gdg-footer-left">
          <span>Total {filtered.length}</span>
          <span>Total Selected {selected.size}</span>
        </div>
        <div className="gdg-footer-center">
          <button disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
            ‹
          </button>
          <span>
            {page} / {totalPages}
          </span>
          <button disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
            ›
          </button>
        </div>
        <div className="gdg-footer-right">
          {pageSizeOptions.map((size) => (
            <button
              key={size}
              className={`gdg-page-size${pageSize === size ? " active" : ""}`}
              onClick={() => {
                setPageSize(size);
                setPage(1);
              }}
            >
              {size}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default GenericDataGrid;
