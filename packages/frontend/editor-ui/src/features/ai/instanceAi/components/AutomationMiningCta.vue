<script lang="ts" setup>
import { N8nBadge, N8nButton, N8nIcon } from '@n8n/design-system';
import { useI18n } from '@n8n/i18n';

const props = defineProps<{
	disabled: boolean;
}>();

const emit = defineEmits<{
	start: [];
}>();

const i18n = useI18n();

function handleStart() {
	if (props.disabled) return;
	emit('start');
}
</script>

<template>
	<button
		type="button"
		:class="$style.cta"
		:disabled="props.disabled"
		data-test-id="instance-ai-automation-mining-cta"
		@click="handleStart"
	>
		<span :class="$style.glow" aria-hidden="true" />

		<span :class="$style.iconWell">
			<N8nIcon icon="telescope" :size="20" />
		</span>

		<span :class="$style.copy">
			<span :class="$style.titleRow">
				<span :class="$style.title">{{
					i18n.baseText('instanceAi.emptyState.mineAutomations.title')
				}}</span>
				<N8nBadge theme="primary" :class="$style.badge">
					{{ i18n.baseText('instanceAi.emptyState.mineAutomations.badge') }}
				</N8nBadge>
			</span>
			<span :class="$style.description">{{
				i18n.baseText('instanceAi.emptyState.mineAutomations.description')
			}}</span>
		</span>

		<N8nButton
			type="primary"
			size="small"
			icon-placement="right"
			icon="arrow-right"
			:disabled="props.disabled"
			:class="$style.action"
			tabindex="-1"
		>
			{{ i18n.baseText('instanceAi.emptyState.mineAutomations.action') }}
		</N8nButton>
	</button>
</template>

<style lang="scss" module>
.cta {
	position: relative;
	overflow: hidden;
	display: flex;
	align-items: center;
	gap: var(--spacing--sm);
	width: 100%;
	margin-top: var(--spacing--lg);
	padding: var(--spacing--sm) var(--spacing--md);
	text-align: left;
	cursor: pointer;
	border: 1px solid var(--color--primary);
	border-radius: var(--radius--lg);
	background-color: var(--background--surface);
	transition:
		transform 0.15s ease,
		box-shadow 0.15s ease;

	&:hover:not(:disabled),
	&:focus-visible:not(:disabled) {
		transform: translateY(-1px);
		box-shadow: 0 var(--spacing--4xs) var(--spacing--sm) var(--color--foreground--tint-2);

		.glow {
			opacity: 1;
		}
	}

	&:disabled {
		cursor: not-allowed;
		opacity: 0.6;
	}
}

/* Soft accent wash bleeding in from the trailing edge, so the row reads as a
   promoted action rather than another neutral card. */
.glow {
	position: absolute;
	inset: 0;
	background: linear-gradient(100deg, transparent 35%, var(--color--primary) 140%);
	opacity: 0.55;
	pointer-events: none;
	transition: opacity 0.15s ease;
}

.iconWell {
	position: relative;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
	width: var(--spacing--xl);
	height: var(--spacing--xl);
	border-radius: var(--radius);
	color: var(--color--primary);
	background-color: var(--color--background--light-2);
}

.copy {
	position: relative;
	display: flex;
	flex-direction: column;
	gap: var(--spacing--5xs);
	min-width: 0;
	flex: 1;
}

.titleRow {
	display: flex;
	align-items: center;
	gap: var(--spacing--2xs);
}

.title {
	font-size: var(--font-size--sm);
	font-weight: var(--font-weight--bold);
	color: var(--color--text--shade-1);
}

.badge {
	flex-shrink: 0;
}

.description {
	font-size: var(--font-size--2xs);
	color: var(--color--text--tint-1);
}

.action {
	position: relative;
	flex-shrink: 0;
}
</style>
