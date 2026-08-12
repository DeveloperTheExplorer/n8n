import type { MigrationContext, ReversibleMigration } from '../migration-types';

const table = 'auth_provider_sync_history';
const triggeredByColumn = 'triggeredBy';
const triggeredByValues = ['schedule', 'ui', 'api'];

export class AddTriggeredByToAuthProviderSyncHistory1786538923373 implements ReversibleMigration {
	async up({ schemaBuilder: { addColumns, column }, runQuery, escape }: MigrationContext) {
		await addColumns(
			table,
			[
				column(triggeredByColumn)
					.varchar(32)
					.withEnumCheck(triggeredByValues)
					.comment(
						"What started this sync: 'schedule' (background job), 'ui' (admin pressed Sync now), or 'api' (public API call).",
					),
			],
			{ recreatesOnSqlite: true },
		);
	}

	async down({ schemaBuilder: { dropEnumCheck, dropColumns } }: MigrationContext) {
		await dropEnumCheck(table, triggeredByColumn, { recreatesOnSqlite: true });
		await dropColumns(table, [triggeredByColumn], { recreatesOnSqlite: true });
	}
}
