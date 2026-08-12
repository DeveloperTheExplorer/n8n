import { Container } from '@n8n/di';
import { ExecutionRepository } from '@/databases/repositories/execution.repository';
import { createManyExecutions } from '../integration/shared/db/executions';
import { createWorkflow } from '../integration/shared/db/workflows';
import type { ExecutionEntity } from '@/databases/entities/execution-entity';
import { truncateTables } from './shared/truncate-tables';
import { runMigration } from './shared/run-migration';
import * as testDb from '../integration/shared/test-db';

describe('SyntheticUnbatchedBackfill1786540742360', () => {
	let executionRepository: ExecutionRepository;

	beforeAll(async () => {
		await testDb.init();
		executionRepository = Container.get(ExecutionRepository);
	});

	beforeEach(async () => {
		await truncateTables(['execution_entity', 'workflow_entity']);
	});

	afterAll(async () => {
		await testDb.terminate();
	});

	it('should set status to unknown for executions with null status', async () => {
		const workflow = await createWorkflow();

		// Create executions with null status by inserting directly
		const executions = await createManyExecutions(3, workflow, async (exec) => {
			return exec;
		});

		// Set status to null directly in the database to simulate pre-migration state
		await executionRepository
			.createQueryBuilder()
			.update()
			.set({ status: null as unknown as ExecutionEntity['status'] })
			.whereInIds(executions.map((e) => e.id))
			.execute();

		// Verify status is null before migration
		const beforeMigration = await executionRepository.findBy({
			id: executions[0].id,
		});
		expect(beforeMigration[0].status).toBeNull();

		await runMigration('SyntheticUnbatchedBackfill1786540742360');

		// Verify all executions now have status 'unknown'
		const afterMigration = await executionRepository.findBy({
			id: executions.map((e) => e.id) as any,
		});

		for (const execution of afterMigration) {
			expect(execution.status).toBe('unknown');
		}
	});

	it('should not modify executions that already have a status', async () => {
		const workflow = await createWorkflow();

		// Create an execution with a specific status
		const [execution] = await createManyExecutions(1, workflow, async (exec) => {
			exec.status = 'success';
			return exec;
		});

		await runMigration('SyntheticUnbatchedBackfill1786540742360');

		const afterMigration = await executionRepository.findOneByOrFail({ id: execution.id });
		expect(afterMigration.status).toBe('success');
	});
});