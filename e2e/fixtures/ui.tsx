import { createRoot } from "react-dom/client";
import { useState } from "react";
import type { ReactNode } from "react";
import {
  createRootRoute,
  createRoute,
  createRouter,
  createMemoryHistory,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { I18nProvider } from "react-aria-components/I18nProvider";
import {
  Breadcrumb,
  Breadcrumbs,
  Button,
  Cell,
  Column,
  ComboBox,
  Row,
  Select,
  Table,
  TableBody,
  TableHeader,
  TextInput,
  Dialog,
  DialogTrigger,
  Grid,
  Heading,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CheckIcon,
  CloseIcon,
  PlusIcon,
  MinusIcon,
  SearchIcon,
  EditIcon,
  TrashIcon,
  MoreIcon,
  SortIcon,
  MealIcon,
  CalendarIcon,
  FilterIcon,
  IconButton,
  Link,
  Menu,
  MenuItem,
  MenuTrigger,
  Modal,
  Popover,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  type Key,
  type IconComponent,
} from "../../src/components/ui";
import { FormExample, TanStackFormExample } from "./ui-forms";
import { ComboBoxExamples, SelectExamples } from "./ui-selection";
import { TableExample } from "./ui-table";

function DialogExample() {
  return (
    <DialogTrigger>
      <Button variant="secondary">Open dialog</Button>
      <Modal size="sm">
        <Dialog>
          <Heading slot="title">Meal details</Heading>
          <p>Review the serving information before publishing a meal.</p>
          <Button slot="close">Close</Button>
        </Dialog>
      </Modal>
    </DialogTrigger>
  );
}

function MenuExample() {
  const [action, setAction] = useState<Key>("");
  return (
    <div className="flex flex-wrap items-center gap-3">
      <MenuTrigger>
        <Button variant="secondary">
          Actions <ChevronDownIcon />
        </Button>
        <Popover>
          <Menu onAction={setAction}>
            <MenuItem id="edit">
              Edit <EditIcon />
            </MenuItem>
            <MenuItem id="archive" variant="danger">
              Archive <TrashIcon />
            </MenuItem>
          </Menu>
        </Popover>
      </MenuTrigger>
      <output>{action}</output>
    </div>
  );
}

const moreIconProps = { width: 24, height: 24, strokeWidth: 2 };

function ActionsExample() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button>
          <PlusIcon /> Add meal
        </Button>
        <Button variant="secondary">Preview</Button>
        <Button variant="quiet">Cancel</Button>
        <Button variant="danger">Remove</Button>
        <IconButton
          icon={MoreIcon}
          iconProps={moreIconProps}
          aria-label="More actions"
          variant="secondary"
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm">Small</Button>
        <Button size="lg">Large</Button>
        <Button isDisabled>Disabled</Button>
        <Button isPending>Saving</Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <DialogExample />
        <MenuExample />
      </div>
    </div>
  );
}

function NavigationExample() {
  return (
    <Tabs>
      <TabList aria-label="Meal views">
        <Tab id="today">Today</Tab>
        <Tab id="week">This week</Tab>
        <Tab id="archive" isDisabled>
          Archive
        </Tab>
      </TabList>
      <TabPanel id="today">Meals scheduled for today.</TabPanel>
      <TabPanel id="week">Meals scheduled for the week.</TabPanel>
      <TabPanel id="archive">Archived meals.</TabPanel>
    </Tabs>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="min-w-0 space-y-4 rounded-panel border border-divider bg-surface p-5 sm:p-6">
      <h2 className="font-display text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

const icons: { name: string; icon: IconComponent }[] = [
  { name: "arrow-left", icon: ArrowLeftIcon },
  { name: "arrow-right", icon: ArrowRightIcon },
  { name: "arrow-up", icon: ArrowUpIcon },
  { name: "arrow-down", icon: ArrowDownIcon },
  { name: "chevron-down", icon: ChevronDownIcon },
  { name: "chevron-right", icon: ChevronRightIcon },
  { name: "check", icon: CheckIcon },
  { name: "close", icon: CloseIcon },
  { name: "plus", icon: PlusIcon },
  { name: "minus", icon: MinusIcon },
  { name: "search", icon: SearchIcon },
  { name: "edit", icon: EditIcon },
  { name: "trash", icon: TrashIcon },
  { name: "more", icon: MoreIcon },
  { name: "sort", icon: SortIcon },
  { name: "meal", icon: MealIcon },
  { name: "calendar", icon: CalendarIcon },
  { name: "filter", icon: FilterIcon },
];

function IconExamples() {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
      {icons.map(({ name, icon: Icon }) => (
        <li
          key={name}
          className="flex items-center gap-2 rounded-control border border-divider px-3 py-2 text-sm text-ink-muted"
        >
          <Icon className="text-accent" />
          <span>{name}</span>
        </li>
      ))}
    </ul>
  );
}

const variantOptions = [{ id: "soup", label: "Soup" }];

function VariantExamples() {
  return (
    <div className="space-y-4" data-testid="core-variants">
      <Button fullWidth variant="soft" size="lg">
        Review menu
      </Button>
      <IconButton shape="circle" icon={PlusIcon} aria-label="Add portion" variant="soft" />
      <Grid columns={2}>
        <TextInput label="Compact name" controlSize="sm" variant="filled" />
        <TextInput label="Large name" controlSize="lg" />
        <Select label="Compact choice" items={variantOptions} controlSize="sm" variant="filled" />
        <ComboBox label="Large search" defaultItems={variantOptions} controlSize="lg" />
      </Grid>
      <Tabs>
        <TabList variant="underline" density="compact" aria-label="Production views">
          <Tab id="prep">Prep</Tab>
          <Tab id="pack">Pack</Tab>
        </TabList>
        <TabPanel id="prep">Prepare meals.</TabPanel>
        <TabPanel id="pack">Pack meals.</TabPanel>
      </Tabs>
      <Table
        aria-label="Compact production"
        density="compact"
        variant="striped"
        selectionMode="single"
      >
        <TableHeader>
          <Column isRowHeader>Meal</Column>
        </TableHeader>
        <TableBody>
          <Row id="soup">
            <Cell>Soup</Cell>
          </Row>
          <Row id="pasta">
            <Cell>Pasta</Cell>
          </Row>
        </TableBody>
      </Table>
    </div>
  );
}

function Gallery() {
  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-8">
      <header className="space-y-3 border-b border-divider pb-6">
        <div className="flex items-center gap-3 text-accent">
          <span className="grid size-11 place-items-center rounded-control bg-accent-soft">
            <MealIcon className="size-7" />
          </span>
          <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
            Meal Picker components
          </h1>
        </div>
        <Breadcrumbs aria-label="Preview navigation">
          <Breadcrumb>
            <Link to="/">Home</Link>
          </Breadcrumb>
          <Breadcrumb>
            <Link to=".">Components</Link>
          </Breadcrumb>
        </Breadcrumbs>
      </header>
      <Panel title="Actions and overlays">
        <ActionsExample />
      </Panel>
      <Grid columns={2} gap="lg" data-testid="component-grid">
        <Panel title="Forms">
          <FormExample />
          <div className="border-t border-divider pt-4">
            <TanStackFormExample />
          </div>
        </Panel>
        <Panel title="Selection">
          <SelectExamples />
          <div className="border-t border-divider pt-4">
            <ComboBoxExamples />
          </div>
        </Panel>
      </Grid>
      <Panel title="Tabs">
        <NavigationExample />
      </Panel>
      <Panel title="Table">
        <TableExample />
      </Panel>
      <Panel title="Core variants">
        <VariantExamples />
      </Panel>
      <Panel title="Icons">
        <IconExamples />
      </Panel>
    </main>
  );
}

function PreviewHome() {
  return (
    <main className="p-8">
      <h1>Preview home</h1>
    </main>
  );
}

const rootRoute = createRootRoute({ component: Outlet });
const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: PreviewHome,
});
const galleryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/gallery",
  component: Gallery,
});
const router = createRouter({
  routeTree: rootRoute.addChildren([homeRoute, galleryRoute]),
  history: createMemoryHistory({ initialEntries: ["/gallery"] }),
});
const root = document.getElementById("root");
if (!root) {
  throw new Error("Missing test fixture root");
}

createRoot(root).render(
  <I18nProvider locale="en">
    <RouterProvider router={router} />
  </I18nProvider>,
);
