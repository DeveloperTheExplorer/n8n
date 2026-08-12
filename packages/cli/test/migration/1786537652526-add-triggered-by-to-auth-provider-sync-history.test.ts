import {
	createMigrationContext,
	initDbUpToMigration,
	runSingleMigration,
	type TestMigrationContext,
} from '@n8n/backend-test-utils';
import { DbConnection } from '@n8n/db';
import { Container } from '@n8n/di';
import { DataSource } from '@n8n/typeorm';

const MIGRATION_NAME = 'AddTriggeredByToAuthProviderSyncHistory1786537652526';
const TABLE = 'auth_provider_sync_history';
const COLUMN = 'triggeredBy';

describe('AddTriggeredByToAuthProviderSyncHistory Migration', () => {
	let dataSource: DataSource;

	beforeEach(async () => {
		const dbConnection = Container.get(DbConnection);
		await dbConnection.init();

		dataSource = Container.get(DataSource);
		const context = createMigrationContext(dataSource);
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
				`SELECT column_name FROM information_schema.columns WHERE table_name = $1 AND column_name = $2`,
				[`${context.tablePrefix}${TABLE}`, COLUMN],
			);
			return result.length > 0;
		} else if (context.isSqlite) {
			const result = await context.queryRunner.query(
				`PRAGMA table_info(${context.escape.tableName(TABLE)})`,
			);
			return result.some((col: { name: string }) => col.name === COLUMN);
		}
		return false;
	}

	async function insertSyncHistoryRow(
		context: TestMigrationContext,
		triggeredBy: string | null,
	): Promise<number> {
		const tableName = context.escape.tableName(TABLE);
		const columns = [
			'providerType',
			'runMode',
			'status',
			'startedAt',
			'endedAt',
			'scanned',
			'created',
			'updated',
			'disabled',
			'error',
			'triggeredBy',
		].map((c) => context.escape.columnName(c));

		const placeholders = context.isPostgres
			? columns.map((_, i) => `$${i + 1}`).join(', ')
			: columns.map(() => '?').join(', ');

		const now = new Date();
		const values = ['ldap', 'dryRun', 'success', now, now, 10, 2, 1, 0, '', triggeredBy];

		await context.queryRunner.query(
			`INSERT INTO ${tableName} (${columns.join(', ')}) VALUES (${placeholders})`,
			values,
		);

		const idResult = await context.queryRunner.query(
			`SELECT MAX(${context.escape.columnName('id')}) as id FROM ${tableName}`,
		);
		return idResult[0].id as number;
	}

	async function getTriggeredBy(
		context: TestMigrationContext,
		id: number,
	): Promise<string | null> {
		const tableName = context.escape.tableName(TABLE);
		const idCol = context.escape.columnName('id');
		const triggeredByCol = context.escape.columnName('triggeredBy');
		const placeholder = context.isPostgres ? '$1' : '?';

		const result = await context.queryRunner.query(
			`SELECT ${triggeredByCol} FROM ${tableName} WHERE ${idCol} = ${placeholder}`,
			[id],
		);
		return (result[0]?.triggeredBy as string | null) ?? null;
	}

	describe('up', () => {
		it('should add the triggeredBy column', async () => {
			const context = createMigrationContext(dataSource);

			expect(await columnExists(context)).toBe(false);

			await runSingleMigration(MIGRATION_NAME);

			expect(await columnExists(context)).toBe(true);
		});

		it('should allow inserting rows with triggeredBy values', async () => {
			const context = createMigrationContext(dataSource);
			await runSingleMigration(MIGRATION_NAME);

			const scheduleId = await insertSyncHistoryRow(context, 'schedule');
			const uiId = await insertSyncHistoryRow(context, 'ui');
			const apiId = await insertSyncHistoryRow(context, 'api');
			const nullId = await insertSyncHistoryRow(context, null);

			expect(await getTriggeredBy(context, scheduleId)).toBe('schedule');
			expect(await getTriggeredBy(context, uiId)).toBe('ui');
			expect(await getTriggeredBy(context, apiId)).toBe('api');
			expect(await getTriggeredBy(context, nullId)).toBeNull();
		});
	});

	describe('down', () => {
		it('should remove the triggeredBy column', async () => {
			const context = createMigrationContext(dataSource);
			await runSingleMigration(MIGRATION_NAME);

			expect(await columnExists(context)).toBe(true);

			await runSingleMigration(MIGRATION_NAME, 'down');

			expect(await columnExists(context)).toBe(false);
		});
	});
});
