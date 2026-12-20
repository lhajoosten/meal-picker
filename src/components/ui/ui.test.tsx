// @vitest-environment node
import { renderToString } from "react-dom/server";
import { expect, test } from "vitest";
import { I18nProvider } from "react-aria-components/I18nProvider";
import {
  Button,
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
  expect(html).toContain('class="react-aria-Button"');
  expect(html).toContain('value="Soup"');
  expect(html).toContain('role="grid"');
  expect(html).toContain('role="rowheader"');
  expect(html).toContain(">Soup<");
});
