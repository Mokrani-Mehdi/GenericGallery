import * as React from "react";
import { GenericDataGrid } from "./GenericDataGrid";
import { ColumnDef } from "./GenericDataGrid.types";

export interface MandatoryWorkingDay {
  ava_day: string;
  ava_name: string;
  workforceName: string;
}

function formatDate(iso: string): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

const columns: ColumnDef<MandatoryWorkingDay>[] = [
  { key: "ava_name", label: "Name", width: "30%" },
  { key: "workforceName", label: "Workforce", width: "30%" },
  {
    key: "ava_day",
    label: "Day",
    render: (row) => formatDate(row.ava_day),
    searchValue: (row) => formatDate(row.ava_day),
    width: "20%",
  },
];

export interface MandatoryWorkingDaysListProps {
  data: MandatoryWorkingDay[];
  /** Table title shown in the header. Defaults to "Mandatory Working Days". */
  title?: string;
  onEdit?: (row: MandatoryWorkingDay) => void;
  onDelete?: (row: MandatoryWorkingDay) => void;
  onSelectionChange?: (rows: MandatoryWorkingDay[]) => void;
}

export const MandatoryWorkingDaysList: React.FC<MandatoryWorkingDaysListProps> = ({
  data,
  title = "Mandatory Working Days",
  onEdit,
  onDelete,
  onSelectionChange,
}) => {
  return (
    <GenericDataGrid<MandatoryWorkingDay>
      title={title}
      data={data}
      columns={columns}
      // No unique id field is provided by the source data (unlike Absences,
      // which has ava_absenceid). Ask the backend to add a real
      // ava_mandatoryworkingdayid if possible — composite keys break if two
      // rows are ever fully identical.
      getRowId={(row, index) => `${row.ava_day}|${row.ava_name}|${row.workforceName}|${index}`}
      onEdit={onEdit}
      onDelete={onDelete}
      onSelectionChange={onSelectionChange}
      searchPlaceholder="Search"
    />
  );
};

export default MandatoryWorkingDaysList;
