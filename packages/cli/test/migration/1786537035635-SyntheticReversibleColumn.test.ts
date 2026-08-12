import {
	createMigrationTestContext,
	initDbUpToMigration,
	runSingleMigration,
	type TestMigrationContext,
} from '@n8n/backend-test-utils';
import { DbConnection } from '@n8n/db';
import { Container } from '@n8n/di';
import { DataSource } from '@n8n/typeorm';

const MIGRATION_NAME = 'SyntheticReversibleColumn1786537035635';
const TABLE_NAME = 'auth_provider_sync_history';
const COLUMN_NAME = 'durationMs';

describe('SyntheticReversibleColumn Migration', () => {
	let dataSource: DataSource;

	beforeEach(async () => {
		const dbConnection = Container.get(DbConnection);
		await dbConnection.init();

		dataSource = Container.get(DataSource);
		const context = createMigrationTestContext(dataSource);
		await context.queryRunner.clearDatabase();
		await initDbUpToMigration(MIGRATION_NAME);
	});

	afterEach(async () => {
		const dbConnection = Container.get(DbConnection);
		await dbConnection.close();
	});

	async function columnExists(context: TestMigrationContext): Promise<boolean> {
		if (context.isPostgres) {
			const result = await context.queryRunner.query(
				`SELECT column_name FROM information_schema.columns
				 WHERE table_name = $1 AND column_name = $2`,
				[`${context.tablePrefix}${TABLE_NAME}`, COLUMN_NAME],
			);
			return result.length > 0;
		} else if (context.isSqlite) {
			const result = await context.queryRunner.query(
				`PRAGMA table_info(${context.escape.tableName(TABLE_NAME)})`,
			);
			return result.some((col: { name: string }) => col.name === COLUMN_NAME);
		}
		return false;
	}

	async function getColumnType(
		context: TestMigrationContext,
	): Promise<{ type: string; nullable: boolean }> {
		if (context.isPostgres) {
			const result = await context.queryRunner.query(
				`SELECT data_type, is_nullable FROM information_schema.columns
				 WHERE table_name = $1 AND column_name = $2`,
				[`${context.tablePrefix}${TABLE_NAME}`, COLUMN_NAME],
			);
			return {
				type: result[0]?.data_type ?? 'unknown',
				nullable: result[0]?.is_nullable === 'YES',
			};
		} else if (context.isSqlite) {
			const result = await context.queryRunner.query(
				`PRAGMA table_info(${context.escape.tableName(TABLE_NAME)})`,
			);
			const column = result.find((col: { name: string }) => col.name === COLUMN_NAME);
			return {
				type: column?.type?.toLowerCase() ?? 'unknown',
				nullable: column?.notnull === 0,
			};
		}
		return { type: 'unknown', nullable: false };
	}

	describe('up', () => {
		it('should add the durationMs column', async () => {
			const context = createMigrationTestContext(dataSource);

			expect(await columnExists(context)).toBe(false);

			await runSingleMigration(MIGRATION_NAME);

			expect(await columnExists(context)).toBe(true);
		});

		it('should create a nullable integer column', async () => {
			const context = createMigrationTestContext(dataSource);

			await runSingleMigration(MIGRATION_NAME);

			const { type, nullable } = await getColumnType(context);
			expect(nullable).toBe(true);
			if (context.isPostgres) {
				expect(type).toBe('integer');
			} else {
				expect(type).toBe('integer');
			}
		});

		it('should preserve existing rows after migration', async () => {
			const context = createMigrationTestContext(dataSource);
			const tableName = context.escape.tableName(TABLE_NAME);

			// Insert a row before the migration
			const placeholder = context.isPostgres ? '$1' : '?';
			await context.queryRunner.query(
				`INSERT INTO ${tableName} ("providerType", "runMode", "status", "startedAt", "endedAt", "scanned", "created", "updated", "disabled")
				 VALUES (${placeholder}, 'manual', 'success', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 10, 5, 3, 2)`,
				['ldap'],
			);

			await runSingleMigration(MIGRATION_NAME);

			const rows = await context.queryRunner.query(`SELECT * FROM ${tableName}`);
			expect(rows).toHaveLength(1);
			expect(rows[0].providerType).toBe('ldap');
			expect(rows[0].durationMs).toBeNull();
		});
	});

	describe('down', () => {
		it('should remove the durationMs column', async () => {
			const context = createMigrationTestContext(dataSource);

			await runSingleMigration(MIGRATION_NAME);
			expect(await columnExists(context)).toBe(true);

			await runSingleMigration(MIGRATION_NAME, 'down');
			expect(await columnExists(context)).toBe(false);
		});
	});
});
