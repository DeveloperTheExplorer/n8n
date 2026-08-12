import type { MigrationContext, ReversibleMigration } from '../migration-types';

const TABLE = 'tag_entity';
const COLUMN = 'sortOrder';

export class SyntheticUnregistered1786532833563 implements ReversibleMigration {
	async up({ schemaBuilder: { addColumns, column } }: MigrationContext) {
		await addColumns(TABLE, [column(COLUMN).int.nullable]);
	}

	async down({ schemaBuilder: { dropColumns } }: MigrationContext) {
		await dropColumns(TABLE, [COLUMN]);
	}
}
