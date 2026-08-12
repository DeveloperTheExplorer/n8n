import { Container } from '@n8n/di';
import { type IrreversibleMigration, type ReversibleMigration } from '@n8n/db';
import { getConnection } from '@/databases/connection';
import * as testDb from '@test-integration/test-db';
import { createMember } from '@test-integration/db/users';
import { SyntheticAuthoringGuide1786540646628 } from '@n8n/db/migrations/common/1786540646628-SyntheticAuthoringGuide';

let migration: ReversibleMigration | IrreversibleMigration;

beforeAll(async () => {
	await testDb.init();
	migration = new SyntheticAuthoringGuide1786540646628();
});

afterAll(async () => {
	await testDb.terminate();
});

test('adds lastSeenAt column to user table', async () => {
	const connection = getConnection();
	const queryRunner = connection.createQueryRunner();

	const user = await createMember();

	try {
		// Verify column exists after migration
		const columns = await queryRunner.getTable('user');
		const lastSeenAtColumn = columns?.columns.find((c) => c.name === 'lastSeenAt');

		expect(lastSeenAtColumn).toBeDefined();
		expect(lastSeenAtColumn?.isNullable).toBe(true);

		// Verify existing users have null value
		const result = await queryRunner.query(
			`SELECT "lastSeenAt" FROM "user" WHERE id = '${user.id}'`,
		);
		expect(result[0].lastSeenAt).toBeNull();
	} finally {
		await queryRunner.release();
	}
});
