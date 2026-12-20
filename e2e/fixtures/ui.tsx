import { createRoot } from "react-dom/client";
import { useCallback, useState } from "react";
import type { FormEvent } from "react";
import { I18nProvider } from "react-aria-components/I18nProvider";
import {
  Button,
  Cell,
  Column,
  Dialog,
  DialogTrigger,
  FieldError,
  Form,
  Heading,
  Input,
  Label,
  Menu,
  MenuItem,
  MenuTrigger,
  Modal,
  Popover,
  Row,
  Table,
  TableBody,
  TableHeader,
  Text,
  TextField,
  type Key,
} from "../../src/components/ui";

function FormExample() {
  const [submitted, setSubmitted] = useState(false);
  const handleSubmit = useCallback((event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  }, []);
  return (
    <Form onSubmit={handleSubmit}>
      <TextField name="name" isRequired>
        <Label>Meal name</Label>
        <Input />
        <Text slot="description">Enter a meal name.</Text>
        <FieldError>A meal name is required.</FieldError>
      </TextField>
      <Button type="submit">Save</Button>
      {submitted && <output>Saved</output>}
    </Form>
  );
}

function DialogExample() {
  return (
    <DialogTrigger>
      <Button>Open dialog</Button>
      <Modal>
        <Dialog>
          <Heading slot="title">Meal details</Heading>
          <Button slot="close">Close</Button>
        </Dialog>
      </Modal>
    </DialogTrigger>
  );
}

function MenuExample() {
  const [action, setAction] = useState<Key>("");
  return (
    <>
      <MenuTrigger>
        <Button>Actions</Button>
        <Popover>
          <Menu onAction={setAction}>
            <MenuItem id="edit">Edit</MenuItem>
            <MenuItem id="archive">Archive</MenuItem>
          </Menu>
        </Popover>
      </MenuTrigger>
      <output>{action}</output>
    </>
  );
}

function TableExample() {
  return (
    <Table aria-label="Meals" selectionMode="single">
      <TableHeader>
        <Column isRowHeader>Name</Column>
        <Column>Servings</Column>
      </TableHeader>
      <TableBody>
        <Row id="soup">
          <Cell>Soup</Cell>
          <Cell>2</Cell>
        </Row>
        <Row id="salad">
          <Cell>Salad</Cell>
          <Cell>4</Cell>
        </Row>
      </TableBody>
    </Table>
  );
}

const root = document.getElementById("root");
if (!root) {
  throw new Error("Missing test fixture root");
}

createRoot(root).render(
  <I18nProvider locale="en">
    <main className="space-y-6 p-6">
      <FormExample />
      <DialogExample />
      <MenuExample />
      <TableExample />
    </main>
  </I18nProvider>,
);
