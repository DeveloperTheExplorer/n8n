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

const MIGRATION_NAME = 'SyntheticEnumWiden1786534748068';

describe('SyntheticEnumWiden Migration', () => {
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
	 * Helper to insert a workflow (prerequisite for execution)
	 */
	async function insertTestWorkflow(
		context: TestMigrationContext,
		workflowId: string,
	): Promise<void> {
		const tableName = context.escape.tableName('workflow_entity');
		const idColumn = context.escape.columnName('id');
		const nameColumn = context.escape.columnName('name');
		const activeColumn = context.escape.columnName('active');
		const createdAtColumn = context.escape.columnName('createdAt');
		const updatedAtColumn = context.escape.columnName('updatedAt');
		const triggerCountColumn = context.escape.columnName('triggerCount');

		const placeholders = context.isPostgres ? '$1, $2, $3, $4, $5, $6' : '?, ?, ?, ?, ?, ?';
		await context.queryRunner.query(
			`INSERT INTO ${tableName} (${idColumn}, ${nameColumn}, ${activeColumn}, ${createdAtColumn}, ${updatedAtColumn}, ${triggerCountColumn})
			 VALUES (${placeholders})`,
			[workflowId, 'Test Workflow', false, new Date(), new Date(), 0],
		);
	}

	/**
	 * Helper to insert an execution with a specific storedAt value
	 */
	async function insertExecution(
		context: TestMigrationContext,
		workflowId: string,
		storedAt: string,
	): Promise<number> {
		const tableName = context.escape.tableName('execution_entity');
		const workflowIdColumn = context.escape.columnName('workflowId');
		const finishedColumn = context.escape.columnName('finished');
		const modeColumn = context.escape.columnName('mode');
		const statusColumn = context.escape.columnName('status');
		const createdAtColumn = context.escape.columnName('createdAt');
		const storedAtColumn = context.escape.columnName('storedAt');

		const placeholders = context.isPostgres ? '$1, $2, $3, $4, $5, $6' : '?, ?, ?, ?, ?, ?';
		const result = await context.queryRunner.query(
			`INSERT INTO ${tableName} (${workflowIdColumn}, ${finishedColumn}, ${modeColumn}, ${statusColumn}, ${createdAtColumn}, ${storedAtColumn})
			 VALUES (${placeholders})
			 RETURNING id`,
			[workflowId, true, 'manual', 'success', new Date(), storedAt],
		);
		return result[0].id;
	}

	/**
	 * Helper to get an execution's storedAt value
	 */
	async function getExecutionStoredAt(
		context: TestMigrationContext,
		executionId: number,
	): Promise<string> {
		const tableName = context.escape.tableName('execution_entity');
		const idColumn = context.escape.columnName('id');
		const storedAtColumn = context.escape.columnName('storedAt');

		const placeholder = context.isPostgres ? '$1' : '?';
		const result = await context.queryRunner.query(
			`SELECT ${storedAtColumn} FROM ${tableName} WHERE ${idColumn} = ${placeholder}`,
			[executionId],
		);
		return result[0]?.storedAt;
	}

	test('should allow inserting execution with gc storedAt after migration', async () => {
		const context = createTestMigrationContext(dataSource);
		const workflowId = nanoid();

		await insertTestWorkflow(context, workflowId);

		// Before migration, inserting 'gc' should fail due to check constraint
		await expect(insertExecution(context, workflowId, 'gc')).rejects.toThrow();

		// Run the migration
		await runSingleMigration(MIGRATION_NAME);

		// After migration, inserting 'gc' should succeed
		const executionId = await insertExecution(context, workflowId, 'gc');
		const storedAt = await getExecutionStoredAt(context, executionId);
		expect(storedAt).toBe('gc');
	});

	test('should preserve existing storedAt values after migration', async () => {
		const context = createTestMigrationContext(dataSource);
		const workflowId = nanoid();

		await insertTestWorkflow(context, workflowId);

		// Insert executions with all existing valid values before migration
		const dbId = await insertExecution(context, workflowId, 'db');
		const fsId = await insertExecution(context, workflowId, 'fs');
		const s3Id = await insertExecution(context, workflowId, 's3');
		const azId = await insertExecution(context, workflowId, 'az');

		// Run the migration
		await runSingleMigration(MIGRATION_NAME);

		// Verify all existing values are preserved
		expect(await getExecutionStoredAt(context, dbId)).toBe('db');
		expect(await getExecutionStoredAt(context, fsId)).toBe('fs');
		expect(await getExecutionStoredAt(context, s3Id)).toBe('s3');
		expect(await getExecutionStoredAt(context, azId)).toBe('az');
	});

	test('should still reject invalid storedAt values after migration', async () => {
		const context = createTestMigrationContext(dataSource);
		const workflowId = nanoid();

		await insertTestWorkflow(context, workflowId);
		await runSingleMigration(MIGRATION_NAME);

		// Invalid values should still be rejected
		await expect(insertExecution(context, workflowId, 'xx')).rejects.toThrow();
		await expect(insertExecution(context, workflowId, 'invalid')).rejects.toThrow();
	});
});