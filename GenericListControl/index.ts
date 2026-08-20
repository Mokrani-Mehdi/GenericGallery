import { IInputs, IOutputs } from "./generated/ManifestTypes";
import * as React from "react";
import * as ReactDOM from "react-dom/client";
import { AbsenceList, Absence } from "./AbsenceList";
import { MandatoryWorkingDaysList, MandatoryWorkingDay } from "./MandatoryWorkingDaysList";

export class GenericListControl implements ComponentFramework.StandardControl<IInputs, IOutputs> {
  private container: HTMLDivElement;
  private notifyOutputChanged: () => void;
  private selectedIds: string[] = [];
  private editId = "";
  private deleteId = "";
  private root: ReactDOM.Root;

  public init(
    context: ComponentFramework.Context<IInputs>,
    notifyOutputChanged: () => void,
    state: ComponentFramework.Dictionary,
    container: HTMLDivElement
  ): void {
    this.container = container;
    this.notifyOutputChanged = notifyOutputChanged;
    this.root = ReactDOM.createRoot(this.container);
  }

  public updateView(context: ComponentFramework.Context<IInputs>): void {
    const raw = context.parameters.AbsencesJson?.raw ?? "[]";
    let data: unknown[] = [];
    try {
      data = JSON.parse(raw);
    } catch {
      data = [];
    }

    // THIS is the piece that was missing: without reading Mode and
    // branching on it, the control has no way to know it should render
    // MandatoryWorkingDaysList instead of AbsenceList — it was always
    // going to show Start date/End date because AbsenceList was the only
    // component ever created, regardless of the JSON's actual shape.
    const mode = (context.parameters.Mode?.raw || "absences").trim();
    const title = context.parameters.Title?.raw || undefined;

    if (mode === "mandatoryDays") {
      const rows = data as MandatoryWorkingDay[];
      this.root.render(
        React.createElement(MandatoryWorkingDaysList, {
          data: rows,
          title,
          onEdit: (row) => {
            this.editId = `${row.ava_day}|${row.ava_name}|${row.workforceName}`;
            this.notifyOutputChanged();
          },
          onDelete: (row) => {
            this.deleteId = `${row.ava_day}|${row.ava_name}|${row.workforceName}`;
            this.notifyOutputChanged();
          },
          onSelectionChange: (rows) => {
            this.selectedIds = rows.map((r) => `${r.ava_day}|${r.ava_name}|${r.workforceName}`);
            this.notifyOutputChanged();
          },
        })
      );
    } else {
      const rows = data as Absence[];
      this.root.render(
        React.createElement(AbsenceList, {
          data: rows,
          title,
          onEdit: (row) => {
            this.editId = row.ava_absenceid;
            this.notifyOutputChanged();
          },
          onDelete: (row) => {
            this.deleteId = row.ava_absenceid;
            this.notifyOutputChanged();
          },
          onSelectionChange: (rows) => {
            this.selectedIds = rows.map((r) => r.ava_absenceid);
            this.notifyOutputChanged();
          },
        })
      );
    }
  }

  public getOutputs(): IOutputs {
    return {
      EditId: this.editId,
      DeleteId: this.deleteId,
      SelectedCount: this.selectedIds.length,
    } as IOutputs;
  }

  public destroy(): void {
    this.root.unmount();
  }
}