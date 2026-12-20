// @vitest-environment node
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import * as Icons from ".";
import { iconGroups } from "../stories/icon-library.story-data";

test("the Storybook library lists every exported icon exactly once", () => {
  const catalogNames = Object.values(iconGroups).flat();
  expect(catalogNames.length).toBeGreaterThanOrEqual(100);
  expect(catalogNames.toSorted()).toEqual(Object.keys(Icons).toSorted());
});

test.each(Object.entries(Icons))(
  "%s renders with the shared decorative SVG contract",
  (_, Icon) => {
    const html = renderToStaticMarkup(<Icon />);

    expect(html).toContain('width="1.25rem"');
    expect(html).toContain('height="1.25rem"');
    expect(html).toContain('viewBox="0 0 24 24"');
    expect(html).toContain('stroke="currentColor"');
    expect(html).toContain('stroke-width="1.75"');
    expect(html).toContain('stroke-linecap="round"');
    expect(html).toContain('stroke-linejoin="round"');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('focusable="false"');
    expect(html).toContain('class="mp-icon"');
    expect(html).toMatch(/<(path|circle|rect|g)\b/);
  },
);

test("an explicit stroke color also colors filled icon details", () => {
  const html = renderToStaticMarkup(<Icons.MoreIcon stroke="rebeccapurple" />);

  expect(html).toContain('stroke="rebeccapurple"');
  expect(html).toContain('fill="rebeccapurple"');
});
