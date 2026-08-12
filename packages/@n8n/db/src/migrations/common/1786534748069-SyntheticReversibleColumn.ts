import type { MigrationContext, ReversibleMigration } from '../migration-types';

const TABLE = 'project';
const COLUMN = 'lastActiveAt';

export class SyntheticReversibleColumn1786534748069 implements ReversibleMigration {
	async up({ schemaBuilder: { addColumns, column } }: MigrationContext) {
		await addColumns(TABLE, [column(COLUMN).timestamp().nullable()]);
	}

	async down({ schemaBuilder: { dropColumns } }: MigrationContext) {
		await dropColumns(TABLE, [COLUMN]);
	}
}
