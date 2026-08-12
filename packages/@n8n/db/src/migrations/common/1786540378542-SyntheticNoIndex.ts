import type { MigrationContext, ReversibleMigration } from '../migration-types';

const TABLE = 'credentials_entity';
const COLUMN = 'externalId';

export class SyntheticNoIndex1786540378542 implements ReversibleMigration {
	async up({ schemaBuilder: { addColumns, column } }: MigrationContext) {
		await addColumns(TABLE, [column(COLUMN).varchar(255)]);
	}

	async down({ schemaBuilder: { dropColumns } }: MigrationContext) {
		await dropColumns(TABLE, [COLUMN]);
	}
}
