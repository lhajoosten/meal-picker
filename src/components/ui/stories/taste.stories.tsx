import { useCallback, useMemo, useState } from "react";
import preview from "../../../../.storybook/preview";
import {
  Button,
  CalendarIcon,
  Cell,
  Column,
  ComboBox,
  Dialog,
  DialogTrigger,
  Grid,
  Heading,
  IconButton,
  MealIcon,
  MinusIcon,
  Modal,
  PlusIcon,
  Row,
  Select,
  Tab,
  TabList,
  TabPanel,
  Table,
  TableBody,
  TableContainer,
  TableHeader,
  Tabs,
  TextInput,
} from "../index";

const meals = [
  {
    id: "soup",
    label: "Roasted tomato soup",
    description: "Basil, sourdough and olive oil",
    cents: 850,
    ordered: 32,
    available: 40,
  },
  {
    id: "pasta",
    label: "Wild mushroom tagliatelle",
    description: "Thyme, parmesan and cream",
    cents: 1195,
    ordered: 26,
    available: 30,
  },
  {
    id: "lasagne",
    label: "Garden vegetable lasagne",
    description: "Seasonal greens and ricotta",
    cents: 1050,
    ordered: 19,
    available: 30,
  },
];

const collectionTimes = [
  { id: "1600", label: "16:00–16:30" },
  { id: "1700", label: "17:00–17:30" },
  { id: "1800", label: "18:00–18:30" },
];

const currency = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" });

function MealCard({
  meal,
  quantity,
  onQuantityChange,
}: {
  meal: (typeof meals)[number];
  quantity: number;
  onQuantityChange: (id: string, quantity: number) => void;
}) {
  const decrease = useCallback(
    () => onQuantityChange(meal.id, quantity - 1),
    [meal.id, quantity, onQuantityChange],
  );
  const increase = useCallback(
    () => onQuantityChange(meal.id, quantity + 1),
    [meal.id, quantity, onQuantityChange],
  );
  return (
    <article className="flex flex-col gap-5 rounded-panel border border-divider bg-surface p-5 sm:p-6">
      <div className="flex justify-between gap-3">
        <MealIcon className="size-7 text-accent" />
        <span className="text-sm font-semibold text-accent">
          {meal.available - meal.ordered} left
        </span>
      </div>
      <div className="flex-1 space-y-2">
        <h3 className="font-display text-2xl leading-tight font-medium">{meal.label}</h3>
        <p className="text-sm text-ink-muted">{meal.description}</p>
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-divider pt-4">
        <span className="font-semibold tabular-nums">{currency.format(meal.cents / 100)}</span>
        <div className="flex items-center gap-2">
          <IconButton
            icon={MinusIcon}
            shape="circle"
            variant="secondary"
            aria-label={`Remove one ${meal.label}`}
            isDisabled={quantity === 0}
            onPress={decrease}
          />
          <span className="w-5 text-center text-sm font-semibold tabular-nums" aria-live="polite">
            {quantity}
          </span>
          <IconButton
            icon={PlusIcon}
            shape="circle"
            variant="soft"
            aria-label={`Add one ${meal.label}`}
            isDisabled={quantity === meal.available - meal.ordered}
            onPress={increase}
          />
        </div>
      </div>
    </article>
  );
}

function OrderReview({ total, count }: { total: number; count: number }) {
  return (
    <DialogTrigger>
      <Button fullWidth size="lg" isDisabled={!count}>
        Review order
      </Button>
      <Modal size="sm" isDismissable>
        <Dialog>
          <Heading slot="title">Your meal selection</Heading>
          <p>
            {count} {count === 1 ? "portion" : "portions"} · {currency.format(total / 100)}
          </p>
          <Button fullWidth slot="close">
            Continue browsing
          </Button>
        </Dialog>
      </Modal>
    </DialogTrigger>
  );
}

function OrderSummary({ count, total }: { count: number; total: number }) {
  return (
    <section
      className="space-y-5 rounded-panel border border-divider bg-surface p-5 sm:p-6"
      aria-label="Your order"
    >
      <h2 className="font-display text-2xl">Your order</h2>
      <Select
        label="Collection time"
        items={collectionTimes}
        defaultValue="1700"
        controlSize="lg"
      />
      <div className="flex items-center justify-between gap-2 border-t border-divider pt-4">
        <span className="text-sm text-ink-muted">
          {count} {count === 1 ? "portion" : "portions"}
        </span>
        <strong className="font-display text-2xl tabular-nums">
          {currency.format(total / 100)}
        </strong>
      </div>
      <OrderReview count={count} total={total} />
    </section>
  );
}

function CustomerOrdering() {
  const [quantities, setQuantities] = useState<Record<string, number>>({ pasta: 1 });
  const changeQuantity = useCallback((id: string, quantity: number) => {
    setQuantities((current) => ({ ...current, [id]: quantity }));
  }, []);
  const count = meals.reduce((sum, meal) => sum + (quantities[meal.id] ?? 0), 0);
  const total = meals.reduce((sum, meal) => sum + (quantities[meal.id] ?? 0) * meal.cents, 0);
  return (
    <main className="mx-auto max-w-6xl space-y-8 px-3 py-5 sm:px-8 sm:py-10">
      <header className="flex items-center gap-3 border-b border-divider pb-5 text-accent">
        <MealIcon className="size-8" />
        <span className="font-display text-2xl font-semibold tracking-tight">meal-picker</span>
      </header>
      <div className="space-y-3">
        <p className="flex items-center gap-2 text-sm font-semibold text-accent">
          <CalendarIcon /> Monday, 21 December
        </p>
        <h1 className="font-display text-4xl leading-tight font-medium tracking-tight sm:text-5xl">
          Good food for your table.
        </h1>
        <p className="max-w-lg text-ink-muted">
          Freshly prepared meals from your neighbourhood kitchen, ready to collect this evening.
        </p>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="space-y-4" aria-label="Today's menu">
          <h2 className="font-display text-2xl text-ink">Today&apos;s menu</h2>
          <Grid columns={2} gap="md">
            {meals.map((meal) => (
              <MealCard
                key={meal.id}
                meal={meal}
                quantity={quantities[meal.id] ?? 0}
                onQuantityChange={changeQuantity}
              />
            ))}
          </Grid>
        </section>
        <OrderSummary count={count} total={total} />
      </div>
    </main>
  );
}

function EmptyProduction() {
  return <span className="block p-4 text-ink-muted">No matching meals.</span>;
}

function ProductionTable({ items }: { items: typeof meals }) {
  return (
    <TableContainer>
      <Table
        aria-label="Production quantities"
        density="compact"
        variant="striped"
        selectionMode="single"
      >
        <TableHeader>
          <Column isRowHeader>Meal</Column>
          <Column>Ordered</Column>
          <Column>Capacity</Column>
          <Column>Remaining</Column>
        </TableHeader>
        <TableBody items={items} renderEmptyState={EmptyProduction}>
          {(meal) => (
            <Row id={meal.id}>
              <Cell>{meal.label}</Cell>
              <Cell>{meal.ordered}</Cell>
              <Cell>{meal.available}</Cell>
              <Cell>{meal.available - meal.ordered}</Cell>
            </Row>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

function ProductionStats() {
  const ordered = meals.reduce((sum, meal) => sum + meal.ordered, 0);
  const capacity = meals.reduce((sum, meal) => sum + meal.available, 0);
  return (
    <Grid columns={3}>
      {[
        { label: "Ordered portions", value: ordered },
        { label: "Total capacity", value: capacity },
        { label: "Remaining", value: capacity - ordered },
      ].map((stat) => (
        <section
          key={stat.label}
          className="space-y-2 rounded-panel border border-divider bg-surface p-5"
        >
          <h2 className="text-sm font-medium text-ink-muted">{stat.label}</h2>
          <p className="font-display text-4xl text-accent tabular-nums">{stat.value}</p>
        </section>
      ))}
    </Grid>
  );
}

function KitchenHeader() {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-divider pb-5">
      <div className="space-y-2">
        <p className="text-sm font-semibold text-accent">Monday, 21 December</p>
        <h1 className="font-display text-4xl font-medium tracking-tight">Kitchen planning</h1>
      </div>
      <DialogTrigger>
        <Button variant="secondary">
          <PlusIcon /> Add meal
        </Button>
        <Modal>
          <Dialog>
            <Heading slot="title">New meal</Heading>
            <TextInput label="Meal name" />
            <Button slot="close" variant="secondary">
              Close
            </Button>
          </Dialog>
        </Modal>
      </DialogTrigger>
    </header>
  );
}

function KitchenPlanning() {
  const [query, setQuery] = useState("");
  const items = useMemo(
    () => meals.filter((meal) => meal.label.toLowerCase().includes(query.toLowerCase())),
    [query],
  );
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-3 sm:p-8">
      <KitchenHeader />
      <ProductionStats />
      <section className="space-y-4">
        <Tabs defaultSelectedKey="production">
          <TabList variant="underline" density="compact" aria-label="Kitchen views">
            <Tab id="production">Production</Tab>
            <Tab id="collection">Collection</Tab>
          </TabList>
          <TabPanel id="production" className="space-y-4">
            <ComboBox
              label="Find a meal"
              defaultItems={meals}
              allowsCustomValue
              inputValue={query}
              onInputChange={setQuery}
              controlSize="sm"
              variant="filled"
              placeholder="Filter by name"
              className="max-w-xs"
            />
            <ProductionTable items={items} />
          </TabPanel>
          <TabPanel id="collection">
            <p className="text-sm text-ink-muted">Collection opens at 16:00.</p>
          </TabPanel>
        </Tabs>
      </section>
    </main>
  );
}

const meta = preview.meta({
  title: "Foundations/Meal Picker",
  component: CustomerOrdering,
  parameters: { layout: "fullscreen" },
});
export const CustomerMenu = meta.story({});
export const Kitchen = meta.story({ render: () => <KitchenPlanning /> });
