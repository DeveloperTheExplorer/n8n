import {
	createTestMigrationContext,
	initDbUpToMigration,
	runSingleMigration,
	undoLastSingleMigration,
	type TestMigrationContext,
} from '@n8n/backend-test-utils';
import { DbConnection } from '@n8n/db';
import { Container } from '@n8n/di';
import { DataSource } from '@n8n/typeorm';

const MIGRATION_NAME = 'AddTriggeredByToAuthProviderSyncHistory1786538923373';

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

	async function insertSyncHistoryRow(
		context: TestMigrationContext,
		providerType: string,
	): Promise<void> {
		const tableName = context.escape.tableName('auth_provider_sync_history');
		await context.runQuery(
			`INSERT INTO ${tableName} ` +
				`(${context.escape.columnName('providerType')}, ` +
				`${context.escape.columnName('runMode')}, ` +
				`${context.escape.columnName('status')}, ` +
				`${context.escape.columnName('startedAt')}, ` +
				`${context.escape.columnName('endedAt')}, ` +
				`${context.escape.columnName('scanned')}, ` +
				`${context.escape.columnName('created')}, ` +
				`${context.escape.columnName('updated')}, ` +
				`${context.escape.columnName('disabled')}) ` +
				`VALUES (:providerType, :runMode, :status, :startedAt, :endedAt, :scanned, :created, :updated, :disabled)`,
			{
				providerType,
				runMode: 'live',
				status: 'success',
				startedAt: new Date(),
				endedAt: new Date(),
				scanned: 10,
				created: 2,
				updated: 3,
				disabled: 1,
			},
		);
	}

	async function getTriggeredByColumn(
		context: TestMigrationContext,
	): Promise<{ exists: boolean; type?: string; nullable?: boolean }> {
		if (context.isPostgres) {
			const result = await context.queryRunner.query(
				`SELECT data_type, character_maximum_length, is_nullable
				 FROM information_schema.columns
				 WHERE table_name = $1 AND column_name = $2`,
				[`${context.tablePrefix}auth_provider_sync_history`, 'triggeredBy'],
			);
			if (result.length === 0) return { exists: false };
			return {
				exists: true,
				type: `${result[0].data_type}(${result[0].character_maximum_length})`,
				nullable: result[0].is_nullable === 'YES',
			};
		} else {
			const result = await context.queryRunner.query(
				`PRAGMA table_info(${context.escape.tableName('auth_provider_sync_history')})`,
			);
			const column = result.find((col: { name: string }) => col.name === 'triggeredBy');
			if (!column) return { exists: false };
			return {
				exists: true,
				type: column.type,
				nullable: column.notnull === 0,
			};
		}
	}

	async function getRows(
		context: TestMigrationContext,
	): Promise<Array<{ providerType: string; triggeredBy: string | null }>> {
		const tableName = context.escape.tableName('auth_provider_sync_history');
		return await context.queryRunner.query(`SELECT * FROM ${tableName}`);
	}

	describe('up', () => {
		it('should add triggeredBy column and preserve existing rows', async () => {
			const context = createTestMigrationContext(dataSource);

			// Insert row before migration
			await insertSyncHistoryRow(context, 'ldap');

			// Run migration
			await runSingleMigration(MIGRATION_NAME);

			// Verify column exists with correct properties
			const columnInfo = await getTriggeredByColumn(context);
			expect(columnInfo.exists).toBe(true);
			expect(columnInfo.nullable).toBe(true);

			// Verify existing row survived with null triggeredBy
			const rows = await getRows(context);
			expect(rows).toHaveLength(1);
			expect(rows[0].providerType).toBe('ldap');
			expect(rows[0].triggeredBy).toBeNull();
		});
	});

	describe('down', () => {
		it('should remove triggeredBy column and preserve existing rows', async () => {
			const context = createTestMigrationContext(dataSource);

			// Insert row before migration
			await insertSyncHistoryRow(context, 'saml');

			// Run migration up
			await runSingleMigration(MIGRATION_NAME);

			// Verify column exists
			let columnInfo = await getTriggeredByColumn(context);
			expect(columnInfo.exists).toBe(true);

			// Run migration down
			await undoLastSingleMigration();

			// Verify column is gone
			columnInfo = await getTriggeredByColumn(context);
			expect(columnInfo.exists).toBe(false);

			// Verify row survived
			const rows = await getRows(context);
			expect(rows).toHaveLength(1);
			expect(rows[0].providerType).toBe('saml');
		});
	});
});
