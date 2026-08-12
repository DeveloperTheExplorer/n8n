import type { MigrationContext, ReversibleMigration } from '../migration-types';

const TABLE_NAME = 'user';
const COLUMN_NAME = 'lastSeenAt';

export class SyntheticAuthoringGuide1786540646628 implements ReversibleMigration {
	async up({ schemaBuilder: { addColumns, column } }: MigrationContext) {
		await addColumns(TABLE_NAME, [column(COLUMN_NAME).timestamp()]);
	}

	async down({ schemaBuilder: { dropColumns } }: MigrationContext) {
		await dropColumns(TABLE_NAME, [COLUMN_NAME]);
	}
}
