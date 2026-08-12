import {
	createTestMigrationContext,
	initDbUpToMigration,
	runSingleMigration,
	type TestMigrationContext,
} from '@n8n/backend-test-utils';
import { DbConnection } from '@n8n/db';
import { Container } from '@n8n/di';
import { DataSource } from '@n8n/typeorm';
import { nanoid } from 'nanoid';

const MIGRATION_NAME = 'SyntheticCodeComment1786534845900';

describe('SyntheticCodeComment Migration', () => {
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

	/**
	 * Helper to check if a column exists on a table
	 */
	async function columnExists(
		context: TestMigrationContext,
		tableName: string,
		columnName: string,
	): Promise<boolean> {
		if (context.isPostgres) {
			const result = await context.queryRunner.query(
				`SELECT column_name
				 FROM information_schema.columns
				 WHERE table_name = $1 AND column_name = $2`,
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

	/**
	 * Helper to get column info
	 */
	async function getColumnInfo(
		context: TestMigrationContext,
		tableName: string,
		columnName: string,
	): Promise<{ type: string; nullable: boolean } | null> {
		if (context.isPostgres) {
			const result = await context.queryRunner.query(
				`SELECT data_type, is_nullable
				 FROM information_schema.columns
				 WHERE table_name = $1 AND column_name = $2`,
				[`${context.tablePrefix}${tableName}`, columnName],
			);
			if (result.length === 0) return null;
			return {
				type: result[0].data_type,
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

	/**
	 * Helper to insert a test workflow
	 */
	async function insertTestWorkflow(
		context: TestMigrationContext,
		id: string,
		retryPolicy?: string,
	): Promise<void> {
		const tableName = context.escape.tableName('workflow_entity');
		const columns = [
			context.escape.columnName('id'),
			context.escape.columnName('name'),
			context.escape.columnName('active'),
			context.escape.columnName('nodes'),
			context.escape.columnName('connections'),
			context.escape.columnName('versionId'),
			context.escape.columnName('createdAt'),
			context.escape.columnName('updatedAt'),
			context.escape.columnName('retryPolicy'),
		].join(', ');

		const placeholders = context.isPostgres
			? '$1, $2, $3, $4, $5, $6, $7, $8, $9'
			: '?, ?, ?, ?, ?, ?, ?, ?, ?';

		await context.queryRunner.query(
			`INSERT INTO ${tableName} (${columns}) VALUES (${placeholders})`,
			[id, 'Test Workflow', false, '[]', '{}', nanoid(), new Date(), new Date(), retryPolicy ?? null],
		);
	}

	/**
	 * Helper to get workflow by id
	 */
	async function getWorkflow(
		context: TestMigrationContext,
		id: string,
	): Promise<{ retryPolicy: string | null } | null> {
		const tableName = context.escape.tableName('workflow_entity');
		const idColumn = context.escape.columnName('id');
		const retryPolicyColumn = context.escape.columnName('retryPolicy');
		const placeholder = context.isPostgres ? '$1' : '?';

		const result = await context.queryRunner.query(
			`SELECT ${retryPolicyColumn} as "retryPolicy" FROM ${tableName} WHERE ${idColumn} = ${placeholder}`,
			[id],
		);
		return result.length > 0 ? result[0] : null;
	}

	describe('up migration', () => {
		it('should add retryPolicy column to workflow_entity table', async () => {
			const context = createTestMigrationContext(dataSource);

			// Verify column does not exist before migration
			const existsBefore = await columnExists(context, 'workflow_entity', 'retryPolicy');
			expect(existsBefore).toBe(false);

			// Run migration
			await runSingleMigration(MIGRATION_NAME);

			// Verify column exists after migration
			const existsAfter = await columnExists(context, 'workflow_entity', 'retryPolicy');
			expect(existsAfter).toBe(true);
		});

		it('should create retryPolicy column as nullable text', async () => {
			const context = createTestMigrationContext(dataSource);

			await runSingleMigration(MIGRATION_NAME);

			const columnInfo = await getColumnInfo(context, 'workflow_entity', 'retryPolicy');
			expect(columnInfo).not.toBeNull();
			expect(columnInfo!.nullable).toBe(true);
			if (context.isPostgres) {
				expect(columnInfo!.type).toBe('text');
			} else {
				expect(columnInfo!.type.toLowerCase()).toBe('text');
			}
		});

		it('should allow storing JSON retry policy in the column', async () => {
			const context = createTestMigrationContext(dataSource);

			await runSingleMigration(MIGRATION_NAME);

			const workflowId = nanoid();
			const retryPolicy = JSON.stringify({ maxRetries: 3, retryDelayMs: 1000 });

			await insertTestWorkflow(context, workflowId, retryPolicy);

			const workflow = await getWorkflow(context, workflowId);
			expect(workflow).not.toBeNull();
			expect(workflow!.retryPolicy).toBe(retryPolicy);
		});

		it('should allow null values for retryPolicy', async () => {
			const context = createTestMigrationContext(dataSource);

			await runSingleMigration(MIGRATION_NAME);

			const workflowId = nanoid();

			await insertTestWorkflow(context, workflowId);

			const workflow = await getWorkflow(context, workflowId);
			expect(workflow).not.toBeNull();
			expect(workflow!.retryPolicy).toBeNull();
		});
	});
});
