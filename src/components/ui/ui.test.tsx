// @vitest-environment node
import { renderToString } from "react-dom/server";
import { expect, expectTypeOf, test } from "vitest";
import { I18nProvider } from "react-aria-components/I18nProvider";
import {
  Button,
  ComboBox,
  Select,
  IconButton,
  CloseIcon,
  PlusIcon,
  TextInput,
  type Key,
  type SelectOption,
  type SelectProps,
  type ComboBoxProps,
  Cell,
  Column,
  Input,
  Label,
  Row,
  Table,
  TableBody,
  TableHeader,
  TextField,
} from ".";

test("shared primitives render on the server", () => {
  const html = renderToString(
    <I18nProvider locale="en">
      <TextField name="meal" defaultValue="Soup">
        <Label>Meal name</Label>
        <Input />
      </TextField>
      <Button>Save</Button>
      <Table aria-label="Meals">
        <TableHeader>
          <Column isRowHeader>Name</Column>
        </TableHeader>
        <TableBody>
          <Row id="soup">
            <Cell>Soup</Cell>
          </Row>
        </TableBody>
      </Table>
    </I18nProvider>,
  );
  expect(html).toContain('class="react-aria-Button mp-button-primary mp-button-md"');
  expect(html).toContain('value="Soup"');
  expect(html).toContain('role="grid"');
  expect(html).toContain('role="rowheader"');
  expect(html).toContain(">Soup<");
});

const options = [
  { id: "soup", label: "Garden soup" },
  { id: "salad", label: "Harvest salad" },
];
const selectedOptions = ["soup", "salad"];

test("composed fields and selections retain their initial values during SSR", () => {
  const html = renderToString(
    <I18nProvider locale="en">
      <TextInput
        label="Meal name"
        defaultValue="Soup"
        isInvalid
        errorMessage="Enter a meal name."
      />
      <Select label="Meal" items={options} defaultValue="soup" />
      <ComboBox
        label="Meals"
        defaultItems={options}
        selectionMode="multiple"
        defaultValue={selectedOptions}
      />
      <IconButton icon={CloseIcon} aria-label="Close meal" />
    </I18nProvider>,
  );
  expect(html).toContain('value="Soup"');
  expect(html).toContain('aria-invalid="true"');
  expect(html).toContain("Enter a meal name.");
  expect(html).toContain("Garden soup");
  expect(html).toContain("Garden soup and Harvest salad");
  expect(html).toContain('aria-label="Close meal"');
  expect(html).toContain('aria-hidden="true"');
});

test("selection modes expose distinct controlled value types", () => {
  expectTypeOf<SelectProps<SelectOption>["value"]>().toEqualTypeOf<Key | null | undefined>();
  expectTypeOf<SelectProps<SelectOption, "multiple">["value"]>().toEqualTypeOf<
    readonly Key[] | undefined
  >();
  expectTypeOf<ComboBoxProps<SelectOption>["onChange"]>().toEqualTypeOf<
    ((value: Key | null) => void) | undefined
  >();
  expectTypeOf<ComboBoxProps<SelectOption, "multiple">["onChange"]>().toEqualTypeOf<
    ((value: Key[]) => void) | undefined
  >();
});

test("individual decorative icons preserve shared defaults and forward SVG props", () => {
  const html = renderToString(
    <PlusIcon
      width={32}
      height={28}
      strokeWidth={2}
      className="custom-icon"
      data-testid="custom"
    />,
  );
  expect(html).toContain('width="32"');
  expect(html).toContain('height="28"');
  expect(html).toContain('stroke-width="2"');
  expect(html).toContain('class="mp-icon custom-icon"');
  expect(html).toContain('data-testid="custom"');
  expect(html).toContain('aria-hidden="true"');
  expect(html).toContain('focusable="false"');
  expect(html).toContain('viewBox="0 0 24 24"');
});
