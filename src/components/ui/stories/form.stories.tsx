import preview from "../../../../.storybook/preview";
import { Form } from "../index";
import { FormExample, TanStackFormExample } from "../../../../e2e/fixtures/ui-forms";

const meta = preview.meta({
  title: "Forms/Form",
  component: Form,
  decorators: [
    (Story) => (
      <div className="max-w-md">
        <Story />
      </div>
    ),
  ],
  parameters: { controls: { disable: true } },
});

export const NativeValidation = meta.story({ render: () => <FormExample /> });
export const TanStackValidation = meta.story({ render: () => <TanStackFormExample /> });
