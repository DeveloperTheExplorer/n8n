# execution_entity

## Table Definition

```sql
CREATE TABLE "execution_entity" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "workflowId" varchar(36) NOT NULL, "finished" boolean NOT NULL, "mode" varchar NOT NULL, "retryOf" varchar, "retrySuccessId" varchar, "startedAt" datetime(3), "stoppedAt" datetime(3), "waitTill" datetime(3), "status" varchar NOT NULL, "deletedAt" datetime(3), "createdAt" datetime(3) NOT NULL DEFAULT (CURRENT_TIMESTAMP), "storedAt" varchar(2) NOT NULL DEFAULT ('db'), "tracingContext" json, "deduplicationKey" varchar(255), "jsonSizeBytes" bigint NOT NULL DEFAULT (0), "binaryDataSizeBytes" bigint NOT NULL DEFAULT (0), "workflowVersionId" varchar(36) DEFAULT (NULL), "usedPrivateCredentials" boolean NOT NULL DEFAULT (0), CONSTRAINT "FK_execution_entity_workflowId" FOREIGN KEY ("workflowId") REFERENCES "workflow_entity" ("id") ON DELETE CASCADE ON UPDATE NO ACTION, CONSTRAINT "CHK_execution_entity_storedAt" CHECK ("storedAt" IN ('db', 'fs', 's3', 'az', 'gc')))
```

## Columns

| Name | Type | Default | Nullable | Children | Parents | Comment |
| ---- | ---- | ------- | -------- | -------- | ------- | ------- |
| id | integer |  | false | [chat_hub_messages](chat_hub_messages.md) [execution_annotations](execution_annotations.md) [execution_data](execution_data.md) [execution_metadata](execution_metadata.md) [test_case_execution](test_case_execution.md) |  |  |
| workflowId | varchar(36) |  | false |  | [workflow_entity](workflow_entity.md) |  |
| finished | boolean |  | false |  |  |  |
| mode | varchar |  | false |  |  |  |
| retryOf | varchar |  | true |  |  |  |
| retrySuccessId | varchar |  | true |  |  |  |
| startedAt | datetime(3) |  | true |  |  |  |
| stoppedAt | datetime(3) |  | true |  |  |  |
| waitTill | datetime(3) |  | true |  |  |  |
| status | varchar |  | false |  |  |  |
| deletedAt | datetime(3) |  | true |  |  |  |
| createdAt | datetime(3) | CURRENT_TIMESTAMP | false |  |  |  |
| storedAt | varchar(2) | 'db' | false |  |  |  |
| tracingContext | json |  | true |  |  |  |
| deduplicationKey | varchar(255) |  | true |  |  |  |
| jsonSizeBytes | bigint | 0 | false |  |  |  |
| binaryDataSizeBytes | bigint | 0 | false |  |  |  |
| workflowVersionId | varchar(36) | NULL | true |  |  |  |
| usedPrivateCredentials | boolean | 0 | false |  |  |  |

## Constraints

| Name | Type | Definition |
| ---- | ---- | ---------- |
| FK_execution_entity_workflowId | FOREIGN KEY | FOREIGN KEY ("workflowId") REFERENCES "workflow_entity" ("id") ON DELETE CASCADE ON UPDATE NO ACTION |
| CHK_execution_entity_storedAt | CHECK | CHECK ("storedAt" IN ('db', 'fs', 's3', 'az', 'gc')) |

## Indexes

| Name | Definition |
| ---- | ---------- |
| IDX_execution_entity_workflowId_status_id | CREATE INDEX "IDX_execution_entity_workflowId_status_id" ON "execution_entity" ("workflowId", "status", "id") WHERE "deletedAt" IS NULL |
| IDX_execution_entity_deduplicationKey | CREATE UNIQUE INDEX "IDX_execution_entity_deduplicationKey" ON "execution_entity" ("deduplicationKey") WHERE "deduplicationKey" IS NOT NULL |
| IDX_execution_entity_deletedAt | CREATE INDEX "IDX_execution_entity_deletedAt" ON "execution_entity" ("deletedAt") |
| idx_execution_entity_stopped_at_status_deleted_at | CREATE INDEX "idx_execution_entity_stopped_at_status_deleted_at" ON "execution_entity" ("stoppedAt", "status", "deletedAt") WHERE "stoppedAt" IS NOT NULL AND "deletedAt" IS NULL |
| idx_execution_entity_wait_till_status_deleted_at | CREATE INDEX "idx_execution_entity_wait_till_status_deleted_at" ON "execution_entity" ("waitTill", "status", "deletedAt") WHERE "waitTill" IS NOT NULL AND "deletedAt" IS NULL |
| idx_execution_entity_workflow_id_started_at | CREATE INDEX "idx_execution_entity_workflow_id_started_at" ON "execution_entity" ("workflowId", "startedAt") WHERE "startedAt" IS NOT NULL AND "deletedAt" IS NULL |

## Relations

```mermaid
erDiagram

"chat_hub_messages" }o--o| "execution_entity" : "FOREIGN KEY (executionId) REFERENCES execution_entity (id) ON DELETE SET NULL ON UPDATE NO ACTION"
"execution_annotations" }o--|| "execution_entity" : "FOREIGN KEY (executionId) REFERENCES execution_entity (id) ON DELETE CASCADE ON UPDATE NO ACTION"
"execution_data" |o--|| "execution_entity" : "FOREIGN KEY (executionId) REFERENCES execution_entity (id) ON DELETE CASCADE ON UPDATE NO ACTION"
"execution_metadata" }o--|| "execution_entity" : "FOREIGN KEY (executionId) REFERENCES execution_entity (id) ON DELETE CASCADE ON UPDATE NO ACTION"
"test_case_execution" }o--o| "execution_entity" : "FOREIGN KEY (executionId) REFERENCES execution_entity (id) ON DELETE SET NULL ON UPDATE NO ACTION"
"execution_entity" }o--|| "workflow_entity" : "FOREIGN KEY (workflowId) REFERENCES workflow_entity (id) ON DELETE CASCADE ON UPDATE NO ACTION"

"execution_entity" {
  integer id PK
  varchar_36_ workflowId FK
  boolean finished
  varchar mode
  varchar retryOf
  varchar retrySuccessId
  datetime_3_ startedAt
  datetime_3_ stoppedAt
  datetime_3_ waitTill
  varchar status
  datetime_3_ deletedAt
  datetime_3_ createdAt
  varchar_2_ storedAt
  json tracingContext
  varchar_255_ deduplicationKey
  bigint jsonSizeBytes
  bigint binaryDataSizeBytes
  varchar_36_ workflowVersionId
  boolean usedPrivateCredentials
}
"chat_hub_messages" {
  uuid id PK
  uuid sessionId FK
  varchar_16_ type
  varchar_128_ name
  text content
  json attachments
  varchar_36_ workflowId FK
  integer executionId FK
  uuid agentId FK
  uuid previousMessageId FK
  uuid retryOfMessageId FK
  uuid revisionOfMessageId FK
  varchar_16_ status
  varchar_256_ model
  varchar_16_ provider
  datetime_3_ createdAt
  datetime_3_ updatedAt
}
"execution_annotations" {
  integer id PK
  integer executionId FK
  varchar_6_ vote
  text note
  datetime_3_ createdAt
  datetime_3_ updatedAt
}
"execution_data" {
  integer executionId PK
  text data
  json workflowData
  varchar_36_ workflowVersionId
}
"execution_metadata" {
  integer id PK
  integer executionId FK
  varchar_255_ key
  text value
}
"test_case_execution" {
  varchar_36_ id PK
  varchar_36_ testRunId FK
  integer executionId FK
  varchar status
  datetime_3_ runAt
  datetime_3_ completedAt
  varchar errorCode
  json errorDetails
  json metrics
  datetime_3_ createdAt
  datetime_3_ updatedAt
  integer runIndex
  json inputs
  json outputs
}
"workflow_entity" {
  varchar_36_ id PK
  varchar_128_ name
  boolean active
  json nodes
  json connections
  datetime_3_ createdAt
  datetime_3_ updatedAt
  json settings
  json staticData
  json pinData
  character_36_ versionId
  integer triggerCount
  varchar_36_ parentFolderId FK
  text description
  json meta
  integer versionCounter
  varchar_36_ activeVersionId FK
  varchar sourceWorkflowId
  boolean isArchived
  json nodeGroups
}
```

---

> Generated by [tbls](https://github.com/k1LoW/tbls)
