import preview from "../../../../.storybook/preview";
import { Button, IconButton } from "../button";
import { CloseIcon } from "../icon/close";
import { Dialog, DialogTrigger, Heading, Modal } from "../index";

const meta = preview.meta({
  title: "Overlays/Dialog",
  component: Modal,
  args: { isDismissable: false },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
  render: (args) => (
    <DialogTrigger>
      <Button variant="secondary">Open meal details</Button>
      <Modal {...args}>
        <Dialog>
          <div className="flex items-center justify-between gap-3">
            <Heading slot="title">Meal details</Heading>
            <IconButton icon={CloseIcon} aria-label="Close dialog" slot="close" />
          </div>
          <p>Review the serving information before publishing Garden soup.</p>
          <Button slot="close">Done</Button>
        </Dialog>
      </Modal>
    </DialogTrigger>
  ),
});

export const Default = meta.story({});
export const Dismissible = meta.story({ args: { isDismissable: true } });

export const Small = meta.story({ args: { size: "sm" } });
export const Large = meta.story({ args: { size: "lg" } });
