import { Column, Entity, Index, PrimaryColumn } from '@n8n/typeorm';

@Entity()
@Index(['webhookId', 'method', 'pathLength'])
export class WebhookEntity {
	@Column()
	workflowId: string;

	@PrimaryColumn()
	webhookPath: string;

	@PrimaryColumn()
	method: string;

	@Column()
	node: string;

	@Column({ nullable: true })
	webhookId: string;

	@Column({ nullable: true })
	pathLength: number;

	@Column({ type: 'text', nullable: true })
	signingSecret: string | null;

	@Column({ type: 'text', nullable: true })
	signingSecretPlain: string | null;
}
