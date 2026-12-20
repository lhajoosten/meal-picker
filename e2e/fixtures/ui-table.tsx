import { useCallback, useMemo } from "react";
import {
  createSortedRowModel,
  rowSortingFeature,
  sortFns,
  tableFeatures,
  useTable,
  type ColumnDef,
} from "@tanstack/react-table";
import {
  Cell,
  Column,
  Row,
  Table,
  TableBody,
  TableContainer,
  TableHeader,
  type SortDescriptor,
} from "../../src/components/ui";

const meals = [
  { id: "soup", name: "Soup", servings: 2 },
  { id: "salad", name: "Salad", servings: 4 },
  { id: "pasta", name: "Pasta", servings: 3 },
];
const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns,
});
const columns: ColumnDef<typeof features, (typeof meals)[number]>[] = [
  { accessorKey: "name", header: "Name" },
  { accessorKey: "servings", header: "Servings" },
];

function getRowId(meal: (typeof meals)[number]) {
  return meal.id;
}

export function TableExample() {
  const table = useTable({ features, columns, data: meals, getRowId });
  const sort = table.state.sorting[0];
  const sortDescriptor = useMemo<SortDescriptor | undefined>(
    () =>
      sort && {
        column: sort.id,
        direction: sort.desc ? "descending" : "ascending",
      },
    [sort],
  );
  const sortBy = useCallback(
    (descriptor: SortDescriptor) => {
      table.setSorting([
        { id: String(descriptor.column), desc: descriptor.direction === "descending" },
      ]);
    },
    [table],
  );
  return (
    <TableContainer>
      <Table
        aria-label="Meals"
        selectionMode="single"
        sortDescriptor={sortDescriptor}
        onSortChange={sortBy}
      >
        <TableHeader>
          {table.getFlatHeaders().map((header) => (
            <Column
              key={header.id}
              id={header.column.id}
              isRowHeader={header.column.id === "name"}
              allowsSorting={header.column.getCanSort()}
            >
              <table.FlexRender header={header} />
            </Column>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.map((row) => (
            <Row key={row.id} id={row.id}>
              {row.getAllCells().map((cell) => (
                <Cell key={cell.id}>
                  <table.FlexRender cell={cell} />
                </Cell>
              ))}
            </Row>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
