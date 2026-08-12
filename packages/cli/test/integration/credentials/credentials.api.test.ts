import { Container } from '@n8n/di';
import type { Scope } from '@n8n/permissions';
import { mock } from 'jest-mock-extended';

import type { CredentialsEntity } from '@n8n/db';
import { CredentialsRepository, SharedCredentialsRepository } from '@n8n/db';
import { FeatureNotLicensedError } from '@/errors/feature-not-licensed.error';
import type { Project } from '@n8n/db';
import { ProjectRepository } from '@n8n/db';
import type { User } from '@n8n/db';

import { affixRoleToSaveCredential, createCredentials } from '../shared/db/credentials';
import { createTeamProject } from '../shared/db/projects';
import { createOwner, createMember } from '../shared/db/users';
import * as testDb from '../shared/test-db';
import type { SuperAgentTest } from '../shared/types';
import * as utils from '../shared/utils';

const { any } = expect;

let owner: User;
let member: User;
let ownerPersonalProject: Project;
let memberPersonalProject: Project;
let authOwnerAgent: SuperAgentTest;
let authMemberAgent: SuperAgentTest;

const testServer = utils.setupTestServer({ endpointGroups: ['credentials'] });

beforeAll(async () => {
	owner = await createOwner();
	member = await createMember();
	ownerPersonalProject = await Container.get(ProjectRepository).getPersonalProjectForUserOrFail(
		owner.id,
	);
	memberPersonalProject = await Container.get(ProjectRepository).getPersonalProjectForUserOrFail(
		member.id,
	);
	authOwnerAgent = testServer.authAgentFor(owner);
	authMemberAgent = testServer.authAgentFor(member);
});

beforeEach(async () => {
	await testDb.truncate(['SharedCredentials', 'Credentials']);
});

describe('CredentialsEntity.externalId', () => {
	it('should persist and retrieve externalId', async () => {
		const credentialsRepository = Container.get(CredentialsRepository);

		const credential = await credentialsRepository.save({
			name: 'Test Credential',
			type: 'testType',
			data: '{}',
			externalId: 'ext-12345',
		});

		const retrieved = await credentialsRepository.findOneBy({ id: credential.id });

		expect(retrieved).toBeDefined();
		expect(retrieved!.externalId).toBe('ext-12345');
	});

	it('should allow null externalId', async () => {
		const credentialsRepository = Container.get(CredentialsRepository);

		const credential = await credentialsRepository.save({
			name: 'Test Credential',
			type: 'testType',
			data: '{}',
			externalId: null,
		});

		const retrieved = await credentialsRepository.findOneBy({ id: credential.id });

		expect(retrieved).toBeDefined();
		expect(retrieved!.externalId).toBeNull();
	});

	it('should find credentials by externalId', async () => {
		const credentialsRepository = Container.get(CredentialsRepository);

		await credentialsRepository.save({
			name: 'First Credential',
			type: 'testType',
			data: '{}',
			externalId: 'ext-aaa',
		});

		await credentialsRepository.save({
			name: 'Second Credential',
			type: 'testType',
			data: '{}',
			externalId: 'ext-bbb',
		});

		const found = await credentialsRepository.findOneBy({ externalId: 'ext-bbb' });

		expect(found).toBeDefined();
		expect(found!.name).toBe('Second Credential');
	});
});
