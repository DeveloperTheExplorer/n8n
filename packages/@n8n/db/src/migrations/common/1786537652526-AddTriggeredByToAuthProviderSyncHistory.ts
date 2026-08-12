import type { MigrationContext, ReversibleMigration } from '../migration-types';

const TABLE = 'auth_provider_sync_history';
const COLUMN = 'triggeredBy';

export class AddTriggeredByToAuthProviderSyncHistory1786537652526 implements ReversibleMigration {
	async up({ schemaBuilder: { addColumns, column } }: MigrationContext) {
		await addColumns(TABLE, [column(COLUMN).varchar(32)], { recreatesOnSqlite: true });
	}

	async down({ schemaBuilder: { dropColumns } }: MigrationContext) {
		await dropColumns(TABLE, [COLUMN], { recreatesOnSqlite: true });
	}
}
