import type { MigrationContext, ReversibleMigration } from '../migration-types';

const TABLE = 'execution_data';
const COLUMN = 'workflowVersionId';

export class SyntheticHotTableRecreation1786532833564 implements ReversibleMigration {
	async up({ schemaBuilder: { addColumns, column } }: MigrationContext) {
		await addColumns(TABLE, [column(COLUMN).varchar(36)], { recreatesOnSqlite: true });
	}

	async down({ schemaBuilder: { dropColumns } }: MigrationContext) {
		await dropColumns(TABLE, [COLUMN], { recreatesOnSqlite: true });
	}
}
