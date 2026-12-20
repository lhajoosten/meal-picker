import type { ComponentProps, Ref } from "react";
import {
  Column as AriaColumn,
  type ColumnProps as AriaColumnProps,
  Table as AriaTable,
  type TableProps as AriaTableProps,
} from "react-aria-components/Table";
import { tv, type VariantProps } from "tailwind-variants/lite";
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

const tableStyles = tv({
  base: "react-aria-Table",
  variants: {
    density: { comfortable: "", compact: "mp-table-compact" },
    variant: { standard: "", striped: "mp-table-striped" },
  },
  defaultVariants: { density: "comfortable", variant: "standard" },
});
type TableVariants = VariantProps<typeof tableStyles>;

export interface TableProps extends AriaTableProps {
  density?: NonNullable<TableVariants["density"]>;
  variant?: NonNullable<TableVariants["variant"]>;
  ref?: Ref<HTMLTableElement | HTMLDivElement>;
}
export function Table({ className, density, variant, ...props }: TableProps) {
  return (
    <AriaTable {...props} className={styledClass(tableStyles({ density, variant }), className)} />
  );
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
