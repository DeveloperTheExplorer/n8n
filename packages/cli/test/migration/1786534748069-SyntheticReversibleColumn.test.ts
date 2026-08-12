import { Container } from '@n8n/di';
import { ProjectRepository } from '@n8n/db';
import { createMigrationHelpers } from '../shared/migration-helpers';
import { SyntheticReversibleColumn1786534748069 } from '@n8n/db/migrations/common/1786534748069-SyntheticReversibleColumn';

const { runMigration, revertMigration, truncate, destroy, getConnection } =
	createMigrationHelpers();

beforeAll(async () => {
	await getConnection();
});

afterAll(async () => {
	await destroy();
});

beforeEach(async () => {
	await truncate(['project']);
});

describe('SyntheticReversibleColumn1786534748069', () => {
	const migration = new SyntheticReversibleColumn1786534748069();

	test('up adds lastActiveAt column to project table', async () => {
		await runMigration(migration);

		const projectRepository = Container.get(ProjectRepository);
		const metadata = projectRepository.metadata;
		const column = metadata.findColumnWithPropertyName('lastActiveAt');

		expect(column).toBeDefined();
		expect(column?.isNullable).toBe(true);
	});

	test('down removes lastActiveAt column from project table', async () => {
		await runMigration(migration);
		await revertMigration(migration);

		const connection = await getConnection();
		const queryRunner = connection.createQueryRunner();
		const table = await queryRunner.getTable('project');
		await queryRunner.release();

		const column = table?.findColumnByName('lastActiveAt');
		expect(column).toBeUndefined();
	});

	test('lastActiveAt can be set and retrieved', async () => {
		await runMigration(migration);

		const projectRepository = Container.get(ProjectRepository);
		const now = new Date();

		const project = await projectRepository.save({
			name: 'Test Project',
			type: 'personal',
			lastActiveAt: now,
		});

		const retrieved = await projectRepository.findOneBy({ id: project.id });
		expect(retrieved?.lastActiveAt).toEqual(now);
	});

	test('lastActiveAt can be null', async () => {
		await runMigration(migration);

		const projectRepository = Container.get(ProjectRepository);

		const project = await projectRepository.save({
			name: 'Test Project',
			type: 'personal',
			lastActiveAt: null,
		});

		const retrieved = await projectRepository.findOneBy({ id: project.id });
		expect(retrieved?.lastActiveAt).toBeNull();
	});
});
