import type { MigrationContext, ReversibleMigration } from '../migration-types';

const TABLE = 'workflow_entity';
const COLUMN = 'retryPolicy';

export class SyntheticCodeComment1786532833566 implements ReversibleMigration {
	async up({ schemaBuilder: { addColumns, column } }: MigrationContext) {
		await addColumns(TABLE, [column(COLUMN).text]);
	}

	async down({ schemaBuilder: { dropColumns } }: MigrationContext) {
		await dropColumns(TABLE, [COLUMN]);
	}
}
