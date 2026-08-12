import { Column, Entity, Index, ManyToMany, OneToMany, PrimaryColumn } from '@n8n/typeorm';
import { IsEmail, IsString, Length } from 'class-validator';

import type { AuthIdentity } from './auth-identity';
import type { SharedCredentials } from './shared-credentials';
import type { SharedWorkflow } from './shared-workflow';
import type { ProjectRelation } from './project-relation';
import { WithTimestamps } from './abstract-entity';
import { objectRetriever, jsonColumn } from '../utils/transformers';
import type { IPersonalizationSurveyAnswers, IUserSettings } from './types';

export type GlobalRole = 'global:owner' | 'global:admin' | 'global:member';
export type AssignableRole = Exclude<GlobalRole, 'global:owner'>;

const STATIC_SCOPE_MAP: Record<GlobalRole, string> = {
	'global:owner': 'owner',
	'global:admin': 'admin',
	'global:member': 'member',
};

@Entity()
export class User extends WithTimestamps {
	@PrimaryColumn('uuid')
	id: string;

	@Column({ type: 'varchar', length: 254, nullable: true })
	@Index({ unique: true })
	@IsEmail()
	email: string;

	@Column({ type: 'varchar', length: 32, nullable: true })
	@IsString({ message: 'First name must be of type string.' })
	@Length(1, 32, { message: 'First name must be $constraint1 to $constraint2 characters long.' })
	firstName: string;

	@Column({ type: 'varchar', length: 32, nullable: true })
	@IsString({ message: 'Last name must be of type string.' })
	@Length(1, 32, { message: 'Last name must be $constraint1 to $constraint2 characters long.' })
	lastName: string;

	@Column({ type: 'varchar', nullable: true })
	password: string;

	@Column({
		type: 'json',
		nullable: true,
		transformer: objectRetriever,
	})
	personalizationAnswers: IPersonalizationSurveyAnswers | null;

	@Column(jsonColumn({
		name: 'settings',
		nullable: true,
		default: { isOnboarded: false },
	}))
	settings: IUserSettings | null;

	@Column({ type: 'varchar', nullable: true })
	apiKey: string;

	@Column({ type: 'varchar', length: 20, default: 'global:member' })
	role: GlobalRole;

	@Column({ type: 'varchar', nullable: true })
	mfaSecret: string | null;

	@Column({ type: 'simple-array', default: '', nullable: false })
	mfaRecoveryCodes: string[];

	@Column({ type: 'boolean', default: false })
	mfaEnabled: boolean;

	@Column({ type: 'boolean', default: false })
	disabled: boolean;

	@Column({ type: 'timestamp', nullable: true })
	lastSeenAt: Date | null;

	@OneToMany('AuthIdentity', 'user')
	authIdentities: AuthIdentity[];

	@ManyToMany('SharedWorkflow', 'users')
	sharedWorkflows: SharedWorkflow[];

	@OneToMany('SharedCredentials', 'user')
	sharedCredentials: SharedCredentials[];

	@OneToMany('ProjectRelation', 'user')
	projectRelations: ProjectRelation[];

	get globalScopes() {
		return STATIC_SCOPE_MAP[this.role];
	}

	get isPending(): boolean {
		return this.password === null;
	}

	get isOwner(): boolean {
		return this.role === 'global:owner';
	}

	toJSON() {
		const { password, apiKey, mfaSecret, mfaRecoveryCodes, ...rest } = this;
		return rest;
	}
}
