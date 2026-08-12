# public.webhook_entity

## Columns

| Name | Type | Nullable | Default | Comment |
| ---- | ---- | -------- | ------- | ------- |
| method | character varying(255) | NO | | |
| node | character varying(255) | NO | | |
| pathLength | integer | YES | | |
| signingSecret | text | YES | | |
| signingSecretPlain | text | YES | | |
| webhookId | character varying(255) | YES | | |
| webhookPath | character varying(255) | NO | | |
| workflowId | character varying(255) | NO | | |

## Constraints

| Name | Type | Columns |
| ---- | ---- | ------- |
| PK_b21ace2e13596ccd87dc9571f42 | PRIMARY KEY | webhookPath, method |

## Indexes

| Name | Columns | Unique |
| ---- | ------- | ------ |
| IDX_b21ace2e13596ccd87dc9571f4 | webhookPath, method | YES |
| IDX_742496f199721a057051e25079 | webhookId, method, pathLength | NO |

## Entity Relationship Diagram

```mermaid
erDiagram
    webhook_entity {
        character_varying_255_ method PK
        character_varying_255_ node
        integer pathLength
        text signingSecret
        text signingSecretPlain
        character_varying_255_ webhookId
        character_varying_255_ webhookPath PK
        character_varying_255_ workflowId
    }
```
