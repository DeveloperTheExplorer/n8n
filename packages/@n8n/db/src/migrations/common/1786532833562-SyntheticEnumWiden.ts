import type { IrreversibleMigration, MigrationContext } from '../migration-types';

const TABLE = 'execution_entity';
const COLUMN = 'storedAt';
const CONSTRAINT = 'CHK_execution_entity_storedAt';

export class SyntheticEnumWiden1786532833562 implements IrreversibleMigration {
	async up({ schemaBuilder: { dropCheckConstraint, addEnumCheck } }: MigrationContext) {
		await dropCheckConstraint(TABLE, CONSTRAINT, { recreatesOnSqlite: true });
		await addEnumCheck(TABLE, COLUMN, ['db', 'fs', 's3', 'az', 'gcs'], {
			recreatesOnSqlite: true,
		});
	}
}
