import type { MigrationContext, ReversibleMigration } from '../migration-types';

const TABLE = 'project';
const COLUMN = 'defaultTimezone';

export class SyntheticReversibleColumn1786536510539 implements ReversibleMigration {
	async up({ schemaBuilder: { addColumns, column } }: MigrationContext) {
		await addColumns(TABLE, [column(COLUMN).varchar(64).nullable]);
	}

	async down({ schemaBuilder: { dropColumns } }: MigrationContext) {
		await dropColumns(TABLE, [COLUMN]);
	}
}
