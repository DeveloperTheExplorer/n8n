import { Container } from '@n8n/di';
import type { MigrationContext } from '@n8n/db';
import { nanoid } from 'nanoid';
import { createMigrationTests } from '../shared/migration-tests';
import { SyntheticPlaintextSecret1786540438211 } from '@n8n/db/migrations/common/1786540438211-SyntheticPlaintextSecret';

let context: MigrationContext;
let migration: SyntheticPlaintextSecret1786540438211;

const TABLE = 'webhook_entity';

createMigrationTests({
	name: 'SyntheticPlaintextSecret',
	migration: SyntheticPlaintextSecret1786540438211,
	beforeAll: async (ctx) => {
		context = ctx;
		migration = Container.get(SyntheticPlaintextSecret1786540438211);
	},
	tests: [
		{
			name: 'should add signingSecretPlain column',
			async before({ runQuery, escape }) {
				const tableName = escape.tableName(TABLE);
				const id = nanoid();
				await runQuery(
					`INSERT INTO ${tableName} ("webhookPath", "method", "workflowId", "node") VALUES (:path, :method, :workflowId, :node)`,
					{ path: `/test-${id}`, method: 'GET', workflowId: 'test-workflow', node: 'Webhook' },
				);
			},
			async after({ runQuery, escape }) {
				const tableName = escape.tableName(TABLE);
				const rows = await runQuery<Array<{ signingSecretPlain: string | null }>>(
					`SELECT "signingSecretPlain" FROM ${tableName} LIMIT 1`,
				);
				expect(rows).toHaveLength(1);
				expect(rows[0].signingSecretPlain).toBeNull();
			},
		},
		{
			name: 'down should remove signingSecretPlain column',
			async before({ runQuery, escape }) {
				await migration.down(context);
				const tableName = escape.tableName(TABLE);
				const rows = await runQuery<Array<Record<string, unknown>>>(
					`SELECT * FROM ${tableName} LIMIT 1`,
				);
				if (rows.length > 0) {
					expect('signingSecretPlain' in rows[0]).toBe(false);
				}
			},
			async after() {
				// Re-apply migration for subsequent tests
				await migration.up(context);
			},
		},
	],
});
