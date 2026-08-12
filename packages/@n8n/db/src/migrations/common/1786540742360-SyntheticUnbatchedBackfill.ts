import type { MigrationContext, IrreversibleMigration } from '../migration-types';

const TABLE = 'execution_entity';
const COLUMN = 'status';

export class SyntheticUnbatchedBackfill1786540742360 implements IrreversibleMigration {
	async up({ runQuery, escape }: MigrationContext) {
		const tableName = escape.tableName(TABLE);
		const columnName = escape.columnName(COLUMN);

		await runQuery(`UPDATE ${tableName} SET ${columnName} = 'unknown' WHERE ${columnName} IS NULL`);
	}
}
