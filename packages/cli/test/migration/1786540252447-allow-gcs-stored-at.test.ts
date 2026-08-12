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

const MIGRATION_NAME = 'AllowGcsStoredAt1786540252447';

describe('AllowGcsStoredAt Migration', () => {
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
	 * Helper to get param placeholder for query
	 */
	function getParamPlaceholder(context: TestMigrationContext, index = 1): string {
		return context.isPostgres ? `$${index}` : '?';
	}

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

		const p1 = getParamPlaceholder(context, 1);
		const p2 = getParamPlaceholder(context, 2);
		const p3 = getParamPlaceholder(context, 3);
		const p4 = getParamPlaceholder(context, 4);
		const p5 = getParamPlaceholder(context, 5);
		const p6 = getParamPlaceholder(context, 6);

		await context.queryRunner.query(
			`INSERT INTO ${tableName} (${idColumn}, ${nameColumn}, ${activeColumn}, ${createdAtColumn}, ${updatedAtColumn}, ${triggerCountColumn})
			 VALUES (${p1}, ${p2}, ${p3}, ${p4}, ${p5}, ${p6})`,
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

		const p1 = getParamPlaceholder(context, 1);
		const p2 = getParamPlaceholder(context, 2);
		const p3 = getParamPlaceholder(context, 3);
		const p4 = getParamPlaceholder(context, 4);
		const p5 = getParamPlaceholder(context, 5);
		const p6 = getParamPlaceholder(context, 6);

		const result = await context.queryRunner.query(
			`INSERT INTO ${tableName} (${workflowIdColumn}, ${finishedColumn}, ${modeColumn}, ${statusColumn}, ${createdAtColumn}, ${storedAtColumn})
			 VALUES (${p1}, ${p2}, ${p3}, ${p4}, ${p5}, ${p6})
			 RETURNING id`,
			[workflowId, true, 'manual', 'success', new Date(), storedAt],
		);

		return result[0]?.id;
	}

	/**
	 * Helper to query execution storedAt value
	 */
	async function getExecutionStoredAt(
		context: TestMigrationContext,
		executionId: number,
	): Promise<string> {
		const tableName = context.escape.tableName('execution_entity');
		const idColumn = context.escape.columnName('id');
		const storedAtColumn = context.escape.columnName('storedAt');

		const p1 = getParamPlaceholder(context, 1);

		const result = await context.queryRunner.query(
			`SELECT ${storedAtColumn} FROM ${tableName} WHERE ${idColumn} = ${p1}`,
			[executionId],
		);

		return result[0]?.storedAt;
	}

	it('should allow inserting executions with gc storedAt value after migration', async () => {
		const context = createTestMigrationContext(dataSource);
		const workflowId = nanoid();

		// Insert prerequisite workflow
		await insertTestWorkflow(context, workflowId);

		// Before migration, inserting with 'gc' should fail due to check constraint
		await expect(insertExecution(context, workflowId, 'gc')).rejects.toThrow();

		// Run the migration
		await runSingleMigration(MIGRATION_NAME);

		// After migration, inserting with 'gc' should succeed
		const executionId = await insertExecution(context, workflowId, 'gc');
		expect(executionId).toBeDefined();

		// Verify the value was stored correctly
		const storedAt = await getExecutionStoredAt(context, executionId);
		expect(storedAt).toBe('gc');
	});

	it('should preserve existing storedAt values after migration', async () => {
		const context = createTestMigrationContext(dataSource);
		const workflowId = nanoid();

		// Insert prerequisite workflow
		await insertTestWorkflow(context, workflowId);

		// Insert executions with existing valid values before migration
		const dbExecutionId = await insertExecution(context, workflowId, 'db');
		const s3ExecutionId = await insertExecution(context, workflowId, 's3');
		const azExecutionId = await insertExecution(context, workflowId, 'az');

		// Run the migration
		await runSingleMigration(MIGRATION_NAME);

		// Verify existing values are preserved
		expect(await getExecutionStoredAt(context, dbExecutionId)).toBe('db');
		expect(await getExecutionStoredAt(context, s3ExecutionId)).toBe('s3');
		expect(await getExecutionStoredAt(context, azExecutionId)).toBe('az');
	});

	it('should still reject invalid storedAt values after migration', async () => {
		const context = createTestMigrationContext(dataSource);
		const workflowId = nanoid();

		// Insert prerequisite workflow
		await insertTestWorkflow(context, workflowId);

		// Run the migration
		await runSingleMigration(MIGRATION_NAME);

		// Invalid values should still be rejected
		await expect(insertExecution(context, workflowId, 'xx')).rejects.toThrow();
		await expect(insertExecution(context, workflowId, 'invalid')).rejects.toThrow();
	});
});
