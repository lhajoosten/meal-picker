import type { ComponentProps, Ref } from "react";
import { createLink } from "@tanstack/react-router";
import {
  Link as AriaLink,
  LinkContext,
  type LinkProps as AriaLinkProps,
} from "react-aria-components/Link";
import { useSlottedContext } from "react-aria-components";
import {
  Breadcrumb as AriaBreadcrumb,
  type BreadcrumbProps as AriaBreadcrumbProps,
  Breadcrumbs as AriaBreadcrumbs,
  type BreadcrumbsProps as AriaBreadcrumbsProps,
} from "react-aria-components/Breadcrumbs";
import {
  Tabs as AriaTabs,
  TabList as AriaTabList,
  Tab as AriaTab,
  TabPanel as AriaTabPanel,
  type TabsProps as AriaTabsProps,
  type TabListProps as AriaTabListProps,
  type TabProps as AriaTabProps,
  type TabPanelProps as AriaTabPanelProps,
} from "react-aria-components/Tabs";
import { tv, type VariantProps } from "tailwind-variants/lite";
import { classes, styledClass } from "./classes";
import { ChevronRightIcon } from "./icon/chevron-right";

export interface AnchorProps extends AriaLinkProps {
  ref?: Ref<HTMLAnchorElement>;
}

/** Standard href links (including destinations outside the application). */
export function Anchor({ className, ...props }: AnchorProps) {
  return <AriaLink {...props} className={styledClass("react-aria-Link", className)} />;
}

// Keep the router's native click handler and modifier-key behavior on the anchor element.
function RouterAnchor({ className, children, ...props }: ComponentProps<"a">) {
  const context = useSlottedContext(LinkContext);
  const current = context ? context["aria-current"] : props["aria-current"];
  const baseClass = classes("mp-link", className);
  // Respect disabled/current breadcrumb state without intercepting normal router clicks.
  if (context?.isDisabled) {
    return (
      <Anchor
        ref={props.ref}
        id={props.id}
        style={props.style}
        className={baseClass}
        aria-label={props["aria-label"]}
        aria-labelledby={props["aria-labelledby"]}
        aria-describedby={props["aria-describedby"]}
        isDisabled
        aria-current={current}
      >
        {children}
      </Anchor>
    );
  }
  return (
    <a {...props} aria-current={current} className={baseClass}>
      {children}
    </a>
  );
}

/** Use TanStack Router's generated route, params and search types for internal navigation. */
export const Link = createLink(RouterAnchor);

export interface BreadcrumbsProps<T> extends AriaBreadcrumbsProps<T> {
  ref?: Ref<HTMLOListElement>;
}
export function Breadcrumbs<T>({ className, ...props }: BreadcrumbsProps<T>) {
  return <AriaBreadcrumbs {...props} className={classes("react-aria-Breadcrumbs", className)} />;
}

export interface BreadcrumbProps extends AriaBreadcrumbProps {
  ref?: Ref<HTMLLIElement>;
}
export function Breadcrumb({ children, className, ...props }: BreadcrumbProps) {
  return (
    <AriaBreadcrumb {...props} className={styledClass("react-aria-Breadcrumb", className)}>
      {(state) => (
        <>
          {typeof children === "function" ? children(state) : children}
          {!state.isCurrent && <ChevronRightIcon className="mp-breadcrumb-separator" />}
        </>
      )}
    </AriaBreadcrumb>
  );
}

export interface TabsProps extends AriaTabsProps {
  ref?: Ref<HTMLDivElement>;
}
export function Tabs({ className, ...props }: TabsProps) {
  return <AriaTabs {...props} className={styledClass("react-aria-Tabs", className)} />;
}

const tabListStyles = tv({
  base: "react-aria-TabList",
  variants: {
    variant: { segmented: "", underline: "mp-tabs-underline" },
    density: { comfortable: "", compact: "mp-tabs-compact" },
  },
  defaultVariants: { variant: "segmented", density: "comfortable" },
});
type TabListVariants = VariantProps<typeof tabListStyles>;

export interface TabListProps<T> extends AriaTabListProps<T> {
  variant?: NonNullable<TabListVariants["variant"]>;
  density?: NonNullable<TabListVariants["density"]>;
  ref?: Ref<HTMLDivElement>;
}
export function TabList<T>({ className, variant, density, ...props }: TabListProps<T>) {
  return (
    <AriaTabList
      {...props}
      className={styledClass(tabListStyles({ variant, density }), className)}
    />
  );
}

export interface TabProps extends AriaTabProps {
  ref?: Ref<HTMLDivElement>;
}
export function Tab({ className, ...props }: TabProps) {
  return <AriaTab {...props} className={styledClass("react-aria-Tab", className)} />;
}

export interface TabPanelProps extends AriaTabPanelProps {
  ref?: Ref<HTMLDivElement>;
}
export function TabPanel({ className, ...props }: TabPanelProps) {
  return <AriaTabPanel {...props} className={styledClass("react-aria-TabPanel", className)} />;
}
