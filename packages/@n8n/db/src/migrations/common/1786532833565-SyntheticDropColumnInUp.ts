import type { IrreversibleMigration, MigrationContext } from '../migration-types';

const TABLE = 'credentials_entity';
const COLUMN = 'resolvableAllowFallback';

export class SyntheticDropColumnInUp1786532833565 implements IrreversibleMigration {
	async up({ schemaBuilder: { dropColumns } }: MigrationContext) {
		await dropColumns(TABLE, [COLUMN]);
	}
}
