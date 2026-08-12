# credentials_entity

## Table Definition

```sql
CREATE TABLE "credentials_entity" (
    "id" integer PRIMARY KEY AUTOINCREMENT NOT NULL,
    "name" varchar(128) NOT NULL,
    "data" text NOT NULL,
    "type" varchar(128) NOT NULL,
    "isManaged" boolean NOT NULL DEFAULT (0),
    "externalId" varchar(255)
)
```

## Columns

| Name | Type | Nullable | Default | Description |
|------|------|----------|---------|-------------|
| data | TEXT | NO | | |
| externalId | VARCHAR(255) | YES | | |
| id | INTEGER | NO | | |
| isManaged | BOOLEAN | NO | 0 | |
| name | VARCHAR(128) | NO | | |
| type | VARCHAR(128) | NO | | |

## Indexes

| Name | Columns | Unique |
|------|---------|--------|
| IDX_07fde106c0b471d8cc80a64fc8 | type | NO |

## Relationships

```mermaid
erDiagram
    credentials_entity {
        INTEGER id PK
        TEXT data
        VARCHAR(255) externalId
        BOOLEAN isManaged
        VARCHAR(128) name
        VARCHAR(128) type
    }

    shared_credentials {
        VARCHAR(36) credentialsId FK
        VARCHAR(36) projectId FK
        VARCHAR(255) role
    }

    shared_credentials }o--|| credentials_entity : "credentialsId"
```
