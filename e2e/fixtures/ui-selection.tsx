import { useState } from "react";
import { ComboBox, Select, type Key, type SelectOption } from "../../src/components/ui";

const options: SelectOption[] = [
  { id: "soup", label: "Garden soup" },
  { id: "salad", label: "Harvest salad" },
  { id: "pasta", label: "Herb pasta" },
  { id: "special", label: "Daily special", isDisabled: true },
];

export function SelectExamples() {
  const [meal, setMeal] = useState<Key | null>(null);
  const [meals, setMeals] = useState<Key[]>([]);
  return (
    <div className="space-y-4">
      <Select
        label="Meal"
        items={options}
        value={meal}
        onChange={setMeal}
        placeholder="Choose a meal"
      />
      <Select
        label="Included meals"
        selectionMode="multiple"
        items={options}
        value={meals}
        onChange={setMeals}
        placeholder="Choose meals"
      />
    </div>
  );
}

export function ComboBoxExamples() {
  const [meal, setMeal] = useState<Key | null>(null);
  const [meals, setMeals] = useState<Key[]>([]);
  return (
    <div className="space-y-4">
      <ComboBox
        label="Find a meal"
        defaultItems={options}
        value={meal}
        onChange={setMeal}
        placeholder="Search meals"
      />
      <ComboBox
        label="Find multiple meals"
        defaultItems={options}
        selectionMode="multiple"
        value={meals}
        onChange={setMeals}
        placeholder="Search and select"
      />
    </div>
  );
}
