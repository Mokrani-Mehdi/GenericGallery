import * as React from "react";
import { GenericDataGrid } from "./GenericDataGrid";
import { ColumnDef, TabDef } from "./GenericDataGrid.types";

export interface Absence {
  ava_absenceid: string;
  ava_description: string | null;
  ava_enddate: string;
  ava_halftimeendcode: number;
  ava_halftimestartcode: number;
  ava_isconfirmationadprequest: boolean;
  ava_name: string;
  ava_startdate: string;
  ava_statutabsencecode: number;
  createdon: string;
  statuscode: number;
  workforceName: string;
}

// statuscode -> label/style. Adjust to match your Dataverse option set values.
const STATUS_MAP: Record<number, { label: string; className: string }> = {
  1: { label: "Pending", className: "pending" },
  2: { label: "Approved", className: "approved" },
  3: { label: "Rejected", className: "rejected" },
};

// ava_statutabsencecode -> the "Reasons" text shown in the screenshot
// (e.g. "Chosen Day Offs", "Test Import"). Replace with your real option set labels.
const REASON_MAP: Record<number, string> = {
  553560000: "Chosen Day Offs",
  553560001: "Test Import",
};

function formatDate(iso: string): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

const columns: ColumnDef<Absence>[] = [
  { key: "ava_name", label: "Name", width: "18%" },
  {
    key: "ava_statutabsencecode",
    label: "Reasons",
    render: (row) => REASON_MAP[row.ava_statutabsencecode] ?? row.ava_statutabsencecode,
    searchValue: (row) => REASON_MAP[row.ava_statutabsencecode] ?? String(row.ava_statutabsencecode),
    width: "20%",
  },
  {
    key: "ava_startdate",
    label: "Start date",
    render: (row) => formatDate(row.ava_startdate),
    searchValue: (row) => formatDate(row.ava_startdate),
    width: "14%",
  },
  {
    key: "ava_enddate",
    label: "End date",
    render: (row) => formatDate(row.ava_enddate),
    searchValue: (row) => formatDate(row.ava_enddate),
    width: "14%",
  },
  {
    key: "statuscode",
    label: "Status",
    render: (row) => {
      const s = STATUS_MAP[row.statuscode] ?? { label: String(row.statuscode), className: "" };
      return <span className={`gdg-status ${s.className}`}>{s.label}</span>;
    },
    searchValue: (row) => STATUS_MAP[row.statuscode]?.label ?? String(row.statuscode),
    width: "12%",
  },
  {
    key: "createdby",
    label: "Created by",
    // No "created by" field exists on the sample data yet — swap for the real
    // field once available (e.g. a lookup's formatted value).
    render: () => "Mehdi MOKRANI",
    excludeFromSearch: false,
    width: "16%",
  },
];

// "Previous Years" drills into the current year and the 2 before it
// (e.g. in 2026: 2026, 2025, 2024). Computed at render time so it never
// goes stale.
function buildTabs(): TabDef<Absence>[] {
  const currentYear = new Date().getFullYear();
  const years = [currentYear, currentYear - 1, currentYear - 2];

  return [
    // "Ongoing" is the full current absence list — no date filtering.
    { key: "ongoing", label: "Ongoing", filter: () => true },
    {
      key: "previousYears",
      label: "Previous Years",
      filter: () => true, // unused directly — the active sub-tab's filter wins
      subTabs: years.map((y) => ({
        key: String(y),
        label: String(y),
        filter: (row) => new Date(row.ava_startdate).getFullYear() === y,
      })),
    },
  ];
}

export interface AbsenceListProps {
  data: Absence[];
  /** Table title shown in the header. Defaults to "Absences", but override
   *  this if the same control instance is ever fed a different list. */
  title?: string;
  onEdit?: (row: Absence) => void;
  onDelete?: (row: Absence) => void;
  onSelectionChange?: (rows: Absence[]) => void;
}

export const AbsenceList: React.FC<AbsenceListProps> = ({
  data,
  title = "Absences",
  onEdit,
  onDelete,
  onSelectionChange,
}) => {
  return (
    <GenericDataGrid<Absence>
      title={title}
      data={data}
      columns={columns}
      tabs={buildTabs()}
      defaultTabKey="ongoing"
      getRowId={(row) => row.ava_absenceid}
      onEdit={onEdit}
      onDelete={onDelete}
      onSelectionChange={onSelectionChange}
    />
  );
};

export default AbsenceList;
