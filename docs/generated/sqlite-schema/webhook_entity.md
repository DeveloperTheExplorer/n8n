# webhook_entity

## Table Definition

```sql
CREATE TABLE "webhook_entity" (
    "workflowId" varchar(255) NOT NULL,
    "webhookPath" varchar(255) NOT NULL,
    "method" varchar(255) NOT NULL,
    "node" varchar(255) NOT NULL,
    "webhookId" varchar(255),
    "pathLength" integer,
    "signingSecret" text,
    "signingSecretPlain" text,
    PRIMARY KEY ("webhookPath", "method")
)
```

## Columns

| Name | Type | Nullable | Default | Comment |
| ---- | ---- | -------- | ------- | ------- |
| method | varchar(255) | NO | | |
| node | varchar(255) | NO | | |
| pathLength | integer | YES | | |
| signingSecret | text | YES | | |
| signingSecretPlain | text | YES | | |
| webhookId | varchar(255) | YES | | |
| webhookPath | varchar(255) | NO | | |
| workflowId | varchar(255) | NO | | |

## Constraints

| Name | Type | Columns |
| ---- | ---- | ------- |
| PRIMARY KEY | PRIMARY KEY | webhookPath, method |

## Indexes

| Name | Columns | Unique |
| ---- | ------- | ------ |
| IDX_742496f199721a057051e25079 | webhookId, method, pathLength | NO |

## Entity Relationship Diagram

```mermaid
erDiagram
    webhook_entity {
        varchar_255_ method PK
        varchar_255_ node
        integer pathLength
        text signingSecret
        text signingSecretPlain
        varchar_255_ webhookId
        varchar_255_ webhookPath PK
        varchar_255_ workflowId
    }
```
