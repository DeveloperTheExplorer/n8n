import type { MigrationContext, ReversibleMigration } from '../migration-types';

const table = 'auth_provider_sync_history';
const triggeredByColumn = 'triggeredBy';
const triggeredByValues = ['schedule', 'ui', 'api'];

export class AddTriggeredByToAuthProviderSyncHistory1786538288490 implements ReversibleMigration {
	async up({ schemaBuilder: { addColumns, column }, runQuery, escape, isPostgres }: MigrationContext) {
		await addColumns(
			table,
			[
				column(triggeredByColumn)
					.varchar(32)
					.withEnumCheck(triggeredByValues)
					.comment(
						"What started this sync: 'schedule' (the recurring job), 'ui' (admin pressed Sync now), or 'api' (public API call).",
					),
			],
			{ recreatesOnSqlite: true },
		);

		if (isPostgres) {
			await runQuery(
				`COMMENT ON COLUMN ${escape.tableName(table)}.${escape.columnName(triggeredByColumn)} IS ` +
					"'What started this sync: schedule (the recurring job), ui (admin pressed Sync now), or api (public API call).'",
			);
		}
	}

	async down({ schemaBuilder: { dropColumns } }: MigrationContext) {
		await dropColumns(table, [triggeredByColumn], { recreatesOnSqlite: true });
	}
}
