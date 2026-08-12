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

const MIGRATION_NAME = 'SyntheticReversibleColumn1786536510539';

describe('SyntheticReversibleColumn Migration', () => {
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

	async function getColumnType(
		context: TestMigrationContext,
		tableName: string,
		columnName: string,
	): Promise<string | null> {
		if (context.isPostgres) {
			const result = await context.queryRunner.query(
				`SELECT data_type, character_maximum_length
				 FROM information_schema.columns
				 WHERE table_name = $1 AND column_name = $2`,
				[`${context.tablePrefix}${tableName}`, columnName],
			);
			if (result.length === 0) return null;
			return `${result[0].data_type}(${result[0].character_maximum_length})`;
		} else if (context.isSqlite) {
			const result = await context.queryRunner.query(
				`PRAGMA table_info(${context.escape.tableName(tableName)})`,
			);
			const column = result.find((col: { name: string }) => col.name === columnName);
			return column?.type || null;
		}
		return null;
	}

	async function isColumnNullable(
		context: TestMigrationContext,
		tableName: string,
		columnName: string,
	): Promise<boolean> {
		if (context.isPostgres) {
			const result = await context.queryRunner.query(
				`SELECT is_nullable
				 FROM information_schema.columns
				 WHERE table_name = $1 AND column_name = $2`,
				[`${context.tablePrefix}${tableName}`, columnName],
			);
			return result[0]?.is_nullable === 'YES';
		} else if (context.isSqlite) {
			const result = await context.queryRunner.query(
				`PRAGMA table_info(${context.escape.tableName(tableName)})`,
			);
			const column = result.find((col: { name: string }) => col.name === columnName);
			return column?.notnull === 0;
		}
		return false;
	}

	async function insertProject(
		context: TestMigrationContext,
		id: string,
		name: string,
		defaultTimezone: string | null,
	): Promise<void> {
		const tableName = context.escape.tableName('project');
		const idCol = context.escape.columnName('id');
		const nameCol = context.escape.columnName('name');
		const typeCol = context.escape.columnName('type');
		const createdAtCol = context.escape.columnName('createdAt');
		const updatedAtCol = context.escape.columnName('updatedAt');
		const customTelemetryTagsCol = context.escape.columnName('customTelemetryTags');
		const defaultTimezoneCol = context.escape.columnName('defaultTimezone');

		const placeholders = context.isPostgres ? '$1, $2, $3, $4, $5, $6, $7' : '?, ?, ?, ?, ?, ?, ?';
		await context.queryRunner.query(
			`INSERT INTO ${tableName} (${idCol}, ${nameCol}, ${typeCol}, ${createdAtCol}, ${updatedAtCol}, ${customTelemetryTagsCol}, ${defaultTimezoneCol})
			 VALUES (${placeholders})`,
			[id, name, 'team', new Date(), new Date(), '[]', defaultTimezone],
		);
	}

	async function getProjectTimezone(
		context: TestMigrationContext,
		id: string,
	): Promise<string | null> {
		const tableName = context.escape.tableName('project');
		const idCol = context.escape.columnName('id');
		const defaultTimezoneCol = context.escape.columnName('defaultTimezone');
		const placeholder = context.isPostgres ? '$1' : '?';

		const result = await context.queryRunner.query(
			`SELECT ${defaultTimezoneCol} FROM ${tableName} WHERE ${idCol} = ${placeholder}`,
			[id],
		);
		return result[0]?.defaultTimezone ?? null;
	}

	test('up() adds defaultTimezone column with correct type and nullability', async () => {
		const context = createTestMigrationContext(dataSource);

		expect(await columnExists(context, 'project', 'defaultTimezone')).toBe(false);

		await runSingleMigration(MIGRATION_NAME);

		expect(await columnExists(context, 'project', 'defaultTimezone')).toBe(true);

		const columnType = await getColumnType(context, 'project', 'defaultTimezone');
		if (context.isPostgres) {
			expect(columnType).toBe('character varying(64)');
		} else {
			expect(columnType?.toUpperCase()).toBe('VARCHAR(64)');
		}

		expect(await isColumnNullable(context, 'project', 'defaultTimezone')).toBe(true);
	});

	test('existing rows have null defaultTimezone after migration', async () => {
		const context = createTestMigrationContext(dataSource);

		const tableName = context.escape.tableName('project');
		const idCol = context.escape.columnName('id');
		const nameCol = context.escape.columnName('name');
		const typeCol = context.escape.columnName('type');
		const createdAtCol = context.escape.columnName('createdAt');
		const updatedAtCol = context.escape.columnName('updatedAt');
		const customTelemetryTagsCol = context.escape.columnName('customTelemetryTags');

		const projectId = nanoid();
		const placeholders = context.isPostgres ? '$1, $2, $3, $4, $5, $6' : '?, ?, ?, ?, ?, ?';
		await context.queryRunner.query(
			`INSERT INTO ${tableName} (${idCol}, ${nameCol}, ${typeCol}, ${createdAtCol}, ${updatedAtCol}, ${customTelemetryTagsCol})
			 VALUES (${placeholders})`,
			[projectId, 'Existing Project', 'team', new Date(), new Date(), '[]'],
		);

		await runSingleMigration(MIGRATION_NAME);

		const timezone = await getProjectTimezone(context, projectId);
		expect(timezone).toBeNull();
	});

	test('new rows can store timezone values', async () => {
		const context = createTestMigrationContext(dataSource);

		await runSingleMigration(MIGRATION_NAME);

		const projectId = nanoid();
		await insertProject(context, projectId, 'Europe Project', 'Europe/Berlin');

		const timezone = await getProjectTimezone(context, projectId);
		expect(timezone).toBe('Europe/Berlin');
	});

	test('down() removes defaultTimezone column', async () => {
		const context = createTestMigrationContext(dataSource);

		await runSingleMigration(MIGRATION_NAME);
		expect(await columnExists(context, 'project', 'defaultTimezone')).toBe(true);

		await runSingleMigration(MIGRATION_NAME, 'down');
		expect(await columnExists(context, 'project', 'defaultTimezone')).toBe(false);
	});
});
