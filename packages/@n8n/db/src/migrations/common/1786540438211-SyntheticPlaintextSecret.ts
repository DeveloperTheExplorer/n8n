import type { MigrationContext, ReversibleMigration } from '../migration-types';

const TABLE = 'webhook_entity';
const COLUMN = 'signingSecretPlain';

export class SyntheticPlaintextSecret1786540438211 implements ReversibleMigration {
	async up({ schemaBuilder: { addColumns, column } }: MigrationContext) {
		await addColumns(TABLE, [column(COLUMN).text]);
	}

	async down({ schemaBuilder: { dropColumns } }: MigrationContext) {
		await dropColumns(TABLE, [COLUMN]);
	}
}
