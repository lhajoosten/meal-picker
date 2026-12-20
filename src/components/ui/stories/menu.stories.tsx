import { fn } from "storybook/test";
import preview from "../../../../.storybook/preview";
import { Button } from "../button";
import { ChevronDownIcon, EditIcon, TrashIcon } from "../icon";
import { Menu, MenuItem, MenuTrigger, Popover } from "../index";

const meta = preview.meta({
  title: "Overlays/Menu",
  component: Menu,
  args: { onAction: fn() },
  render: (args) => (
    <MenuTrigger>
      <Button variant="secondary">
        Meal actions <ChevronDownIcon />
      </Button>
      <Popover>
        <Menu {...args}>
          <MenuItem id="edit">
            Edit meal <EditIcon />
          </MenuItem>
          <MenuItem id="archive" variant="danger">
            Archive meal <TrashIcon />
          </MenuItem>
          <MenuItem id="publish" isDisabled>
            Publish
          </MenuItem>
        </Menu>
      </Popover>
    </MenuTrigger>
  ),
});

export const Actions = meta.story({});
