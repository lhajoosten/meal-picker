import type { ComponentProps, Ref } from "react";
import {
  Column as AriaColumn,
  type ColumnProps as AriaColumnProps,
  Table as AriaTable,
  type TableProps as AriaTableProps,
} from "react-aria-components/Table";
import { classes, styledClass } from "./classes";
import { ArrowDownIcon } from "./icon/arrow-down";
import { ArrowUpIcon } from "./icon/arrow-up";
import { SortIcon } from "./icon/sort";

export {
  Cell,
  Row,
  TableHeader,
  TableBody,
  type CellProps,
  type RowProps,
  type TableHeaderProps,
  type TableBodyProps,
  type Key,
  type Selection,
  type SortDescriptor,
} from "react-aria-components/Table";

export interface TableProps extends AriaTableProps {
  ref?: Ref<HTMLTableElement | HTMLDivElement>;
}
export function Table({ className, ...props }: TableProps) {
  return <AriaTable {...props} className={styledClass("react-aria-Table", className)} />;
}

export function TableContainer({ className, ...props }: ComponentProps<"div">) {
  return <div {...props} className={classes("mp-table-container", className)} />;
}

export interface ColumnProps extends AriaColumnProps {
  ref?: Ref<HTMLTableCellElement | HTMLDivElement>;
}
export function Column({ children, className, ...props }: ColumnProps) {
  return (
    <AriaColumn {...props} className={styledClass("react-aria-Column", className)}>
      {(state) => {
        const SortIndicator =
          state.sortDirection === "ascending"
            ? ArrowUpIcon
            : state.sortDirection === "descending"
              ? ArrowDownIcon
              : SortIcon;
        return (
          <span className="mp-column-content">
            {typeof children === "function" ? children(state) : children}
            {state.allowsSorting && <SortIndicator />}
          </span>
        );
      }}
    </AriaColumn>
  );
}
