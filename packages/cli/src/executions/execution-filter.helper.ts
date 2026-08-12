import type { ExecutionSummaries } from './execution.types';

/** Extracted so the list and count paths cannot drift apart. */
export function hasActiveFilter(query: ExecutionSummaries.RangeQuery): boolean {
	return query.status !== undefined && query.status.length > 0;
}
