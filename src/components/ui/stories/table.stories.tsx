import preview from "../../../../.storybook/preview";
import { Cell, Column, Row, Table, TableBody, TableContainer, TableHeader } from "../index";
import { TableExample } from "../../../../e2e/fixtures/ui-table";

const meals = [
  { id: "soup", name: "Garden soup", servings: 2 },
  { id: "salad", name: "Harvest salad", servings: 4 },
  { id: "pasta", name: "Herb pasta", servings: 3 },
];

const meta = preview.meta({
  title: "Data/Table",
  component: Table,
  args: { "aria-label": "Meals", selectionMode: "single" },
  argTypes: {
    selectionMode: { control: "inline-radio", options: ["none", "single", "multiple"] },
    density: { control: "inline-radio", options: ["comfortable", "compact"] },
    variant: { control: "inline-radio", options: ["standard", "striped"] },
  },
  render: (args) => (
    <TableContainer>
      <Table {...args}>
        <TableHeader>
          <Column isRowHeader>Name</Column>
          <Column>Servings</Column>
        </TableHeader>
        <TableBody items={meals}>
          {(meal) => (
            <Row id={meal.id}>
              <Cell>{meal.name}</Cell>
              <Cell>{meal.servings}</Cell>
            </Row>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  ),
});

export const SingleSelection = meta.story({});
export const MultipleSelection = meta.story({ args: { selectionMode: "multiple" } });
export const Sortable = meta.story({
  parameters: { controls: { disable: true } },
  render: () => <TableExample />,
});

export const CompactStriped = meta.story({ args: { density: "compact", variant: "striped" } });
