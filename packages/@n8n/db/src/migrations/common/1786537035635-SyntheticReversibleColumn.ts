import type { MigrationContext, ReversibleMigration } from '../migration-types';

const TABLE = 'auth_provider_sync_history';
const COLUMN = 'durationMs';

export class SyntheticReversibleColumn1786537035635 implements ReversibleMigration {
	async up({ schemaBuilder: { addColumns, column } }: MigrationContext) {
		await addColumns(TABLE, [column(COLUMN).int], { recreatesOnSqlite: true });
	}

	async down({ schemaBuilder: { dropColumns } }: MigrationContext) {
		await dropColumns(TABLE, [COLUMN], { recreatesOnSqlite: true });
	}
}
