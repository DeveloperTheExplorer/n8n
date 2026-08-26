import { readonly, ref } from 'vue';

/**
 * Carries the mining request from the tools-connection modal back to the empty
 * view. The modal is mounted globally, not as a child of the view that owns
 * thread creation, so the two cannot talk over props or events.
 */
const request = ref<{ connectedApps: string[]; requestedAt: number } | null>(null);

export function useAutomationMiningHandoff() {
	function requestMining(connectedApps: string[]): void {
		// Timestamped so two consecutive requests with the same apps still trigger
		// a watcher — the app list alone is not distinguishable.
		request.value = { connectedApps, requestedAt: Date.now() };
	}

	function consumeRequest(): string[] | null {
		const pending = request.value;
		if (!pending) return null;
		request.value = null;
		return pending.connectedApps;
	}

	return { request: readonly(request), requestMining, consumeRequest };
}
