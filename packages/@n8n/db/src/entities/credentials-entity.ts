import { Column, Entity, Index, OneToMany, PrimaryGeneratedColumn } from '@n8n/typeorm';
import { IsArray, IsObject, IsString, Length } from 'class-validator';

import type { SharedCredentials } from './shared-credentials';

@Entity()
export class CredentialsEntity {
	@PrimaryGeneratedColumn()
	id: string;

	@Column({ length: 128 })
	@IsString({ message: 'Credential `name` must be of type string.' })
	@Length(3, 128, {
		message: 'Credential name must be $constraint1 to $constraint2 characters long.',
	})
	name: string;

	@Column('text')
	@IsObject()
	data: string;

	@Index()
	@IsString({ message: 'Credential `type` must be of type string.' })
	@Column({
		length: 128,
	})
	type: string;

	@OneToMany('SharedCredentials', 'credentials')
	shared: SharedCredentials[];

	@Column({
		type: 'boolean',
		default: false,
	})
	isManaged: boolean;

	@Column({ type: 'varchar', length: 255, nullable: true })
	@IsString({ message: 'Credential `externalId` must be of type string.' })
	externalId: string | null;
}
