import userEvent from '@testing-library/user-event';
import { createComponentRenderer } from '@/__tests__/render';
import AutomationMiningCta from '../components/AutomationMiningCta.vue';

const renderComponent = createComponentRenderer(AutomationMiningCta);

describe('AutomationMiningCta', () => {
	it('renders the promoted copy from i18n', () => {
		const { getByTestId } = renderComponent({ props: { disabled: false } });
		const cta = getByTestId('instance-ai-automation-mining-cta');

		expect(cta).toHaveTextContent('Mine my apps for automations');
		expect(cta).toHaveTextContent('New');
		expect(cta).toHaveTextContent('Start mining');
		expect(cta).toHaveTextContent('Connect Notion, Slack or Linear');
	});

	it('emits start when clicked', async () => {
		const { getByTestId, emitted } = renderComponent({ props: { disabled: false } });

		await userEvent.click(getByTestId('instance-ai-automation-mining-cta'));

		expect(emitted().start).toHaveLength(1);
	});

	it('does not emit start while disabled', async () => {
		const { getByTestId, emitted } = renderComponent({ props: { disabled: true } });

		await userEvent.click(getByTestId('instance-ai-automation-mining-cta'));

		expect(emitted().start).toBeUndefined();
	});
});
