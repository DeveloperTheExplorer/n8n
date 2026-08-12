import {
	createTestMigrationContext,
	initDbUpToMigration,
	runSingleMigration,
	type TestMigrationContext,
} from '@n8n/backend-test-utils';
import { DbConnection } from '@n8n/db';
import { Container } from '@n8n/di';
import { DataSource } from '@n8n/typeorm';

const MIGRATION_NAME = 'AddTriggeredByToAuthProviderSyncHistory1786538288490';

describe('AddTriggeredByToAuthProviderSyncHistory Migration', () => {
	let dataSource: DataSource;

	beforeEach(async () => {
		const dbConnection = Container.get(DbConnection);
		await dbConnection.init();

		dataSource = Container.get(DataSource);
		const context = createTestMigrationContext(dataSource);
		await context.queryRunner.clearDatabase();
		await initDbUpToMigration(MIGRATION_NAME);
	});

	afterEach(async () => {
		const dbConnection = Container.get(DbConnection);
		await dbConnection.close();
	});

	async function columnExists(
		context: TestMigrationContext,
		tableName: string,
		columnName: string,
	): Promise<boolean> {
		if (context.isPostgres) {
			const result = await context.queryRunner.query(
				`SELECT column_name FROM information_schema.columns WHERE table_name = $1 AND column_name = $2`,
				[`${context.tablePrefix}${tableName}`, columnName],
			);
			return result.length > 0;
		} else if (context.isSqlite) {
			const result = await context.queryRunner.query(
				`PRAGMA table_info(${context.escape.tableName(tableName)})`,
			);
			return result.some((col: { name: string }) => col.name === columnName);
		}
		return false;
	}

	async function getColumnInfo(
		context: TestMigrationContext,
		tableName: string,
		columnName: string,
	): Promise<{ type: string; nullable: boolean } | null> {
		if (context.isPostgres) {
			const result = await context.queryRunner.query(
				`SELECT data_type, character_maximum_length, is_nullable
				 FROM information_schema.columns
				 WHERE table_name = $1 AND column_name = $2`,
				[`${context.tablePrefix}${tableName}`, columnName],
			);
			if (result.length === 0) return null;
			return {
				type: `${result[0].data_type}(${result[0].character_maximum_length})`,
				nullable: result[0].is_nullable === 'YES',
			};
		} else if (context.isSqlite) {
			const result = await context.queryRunner.query(
				`PRAGMA table_info(${context.escape.tableName(tableName)})`,
			);
			const column = result.find((col: { name: string }) => col.name === columnName);
			if (!column) return null;
			return {
				type: column.type,
				nullable: column.notnull === 0,
			};
		}
		return null;
	}

	async function checkConstraintExists(
		context: TestMigrationContext,
		tableName: string,
		constraintName: string,
	): Promise<boolean> {
		if (context.isPostgres) {
			const result = await context.queryRunner.query(
				`SELECT constraint_name FROM information_schema.table_constraints
				 WHERE table_name = $1 AND constraint_name = $2 AND constraint_type = 'CHECK'`,
				[`${context.tablePrefix}${tableName}`, constraintName],
			);
			return result.length > 0;
		} else if (context.isSqlite) {
			const result = await context.queryRunner.query(
				`SELECT sql FROM sqlite_master WHERE type = 'table' AND name = ?`,
				[`${context.tablePrefix}${tableName}`],
			);
			if (result.length === 0) return false;
			return result[0].sql.includes(constraintName);
		}
		return false;
	}

	async function insertSyncHistory(
		context: TestMigrationContext,
		triggeredBy: string | null,
	): Promise<void> {
		const tableName = context.escape.tableName('auth_provider_sync_history');
		const now = new Date();

		if (context.isPostgres) {
			await context.queryRunner.query(
				`INSERT INTO ${tableName} ("providerType", "runMode", "status", "startedAt", "endedAt", "scanned", "created", "updated", "disabled", "triggeredBy")
				 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
				['ldap', 'live', 'success', now, now, 10, 2, 1, 0, triggeredBy],
			);
		} else {
			await context.queryRunner.query(
				`INSERT INTO ${tableName} ("providerType", "runMode", "status", "startedAt", "endedAt", "scanned", "created", "updated", "disabled", "triggeredBy")
				 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
				['ldap', 'live', 'success', now, now, 10, 2, 1, 0, triggeredBy],
			);
		}
	}

	async function getSyncHistoryTriggeredBy(
		context: TestMigrationContext,
	): Promise<Array<string | null>> {
		const tableName = context.escape.tableName('auth_provider_sync_history');
		const result = await context.queryRunner.query(
			`SELECT "triggeredBy" FROM ${tableName} ORDER BY "id"`,
		);
		return result.map((row: { triggeredBy: string | null }) => row.triggeredBy);
	}

	describe('up', () => {
		it('should add the triggeredBy column with correct type and nullability', async () => {
			const context = createTestMigrationContext(dataSource);

			expect(await columnExists(context, 'auth_provider_sync_history', 'triggeredBy')).toBe(false);

			await runSingleMigration(MIGRATION_NAME);

			expect(await columnExists(context, 'auth_provider_sync_history', 'triggeredBy')).toBe(true);

			const columnInfo = await getColumnInfo(context, 'auth_provider_sync_history', 'triggeredBy');
			expect(columnInfo).not.toBeNull();
			expect(columnInfo!.nullable).toBe(true);
			if (context.isPostgres) {
				expect(columnInfo!.type).toBe('character varying(32)');
			} else {
				expect(columnInfo!.type.toUpperCase()).toBe('VARCHAR(32)');
			}
		});

		it('should add the enum check constraint', async () => {
			await runSingleMigration(MIGRATION_NAME);

			const context = createTestMigrationContext(dataSource);
			const constraintName = `CHK_${context.tablePrefix}auth_provider_sync_history_triggeredBy`;
			expect(
				await checkConstraintExists(context, 'auth_provider_sync_history', constraintName),
			).toBe(true);
		});

		it('should allow inserting valid triggeredBy values', async () => {
			await runSingleMigration(MIGRATION_NAME);

			const context = createTestMigrationContext(dataSource);

			await insertSyncHistory(context, 'schedule');
			await insertSyncHistory(context, 'ui');
			await insertSyncHistory(context, 'api');
			await insertSyncHistory(context, null);

			const values = await getSyncHistoryTriggeredBy(context);
			expect(values).toEqual(['schedule', 'ui', 'api', null]);
		});

		it('should reject invalid triggeredBy values', async () => {
			await runSingleMigration(MIGRATION_NAME);

			const context = createTestMigrationContext(dataSource);

			await expect(insertSyncHistory(context, 'invalid')).rejects.toThrow();
		});
	});

	describe('down', () => {
		it('should remove the triggeredBy column', async () => {
			await runSingleMigration(MIGRATION_NAME);

			const context = createTestMigrationContext(dataSource);
			expect(await columnExists(context, 'auth_provider_sync_history', 'triggeredBy')).toBe(true);

			await runSingleMigration(MIGRATION_NAME, 'down');

			expect(await columnExists(context, 'auth_provider_sync_history', 'triggeredBy')).toBe(false);
		});

		it('should preserve existing rows after rollback', async () => {
			await runSingleMigration(MIGRATION_NAME);

			const context = createTestMigrationContext(dataSource);
			await insertSyncHistory(context, 'schedule');
			await insertSyncHistory(context, 'ui');

			await runSingleMigration(MIGRATION_NAME, 'down');

			const tableName = context.escape.tableName('auth_provider_sync_history');
			const result = await context.queryRunner.query(`SELECT COUNT(*) as count FROM ${tableName}`);
			const count = context.isPostgres ? parseInt(result[0].count, 10) : result[0].count;
			expect(count).toBe(2);
		});
	});
});
