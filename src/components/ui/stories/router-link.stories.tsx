import { useState } from "react";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import preview from "../../../../.storybook/preview";
import { Breadcrumb, Breadcrumbs, Link } from "../navigation";

function MealDetails() {
  return (
    <div className="space-y-4">
      <Breadcrumbs aria-label="Meal navigation">
        <Breadcrumb>
          <Link to="/">Meals</Link>
        </Breadcrumb>
        <Breadcrumb>
          <Link to=".">Garden soup</Link>
        </Breadcrumb>
      </Breadcrumbs>
      <h2 className="font-display text-2xl">Garden soup</h2>
      <Link to="/">Back to meals</Link>
    </div>
  );
}

function MealList() {
  return <h2 className="font-display text-2xl">Meal list</h2>;
}

const root = createRootRoute({ component: Outlet });
const meals = createRoute({ getParentRoute: () => root, path: "/", component: MealList });
const details = createRoute({ getParentRoute: () => root, path: "/meal", component: MealDetails });
const routeTree = root.addChildren([meals, details]);

function RouterExample() {
  const [router] = useState(() =>
    createRouter({ routeTree, history: createMemoryHistory({ initialEntries: ["/meal"] }) }),
  );
  return <RouterProvider router={router} />;
}

const meta = preview.meta({ title: "Navigation/Router link", component: RouterExample });
export const InternalNavigation = meta.story({});
