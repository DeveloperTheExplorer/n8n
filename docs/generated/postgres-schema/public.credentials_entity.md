# public.credentials_entity

## Columns

| Name | Type | Nullable | Default | Description |
|------|------|----------|---------|-------------|
| data | text | NO | | |
| externalId | character varying(255) | YES | | |
| id | integer | NO | nextval('credentials_entity_id_seq') | |
| isManaged | boolean | NO | false | |
| name | character varying(128) | NO | | |
| type | character varying(128) | NO | | |

## Constraints

| Name | Type | Columns |
|------|------|---------|
| PK_814c3d3c36e8a27fa8edb761b0e | PRIMARY KEY | id |

## Indexes

| Name | Columns | Unique |
|------|---------|--------|
| IDX_07fde106c0b471d8cc80a64fc8 | type | NO |
| PK_814c3d3c36e8a27fa8edb761b0e | id | YES |

## Relationships

```mermaid
erDiagram
    credentials_entity {
        integer id PK
        text data
        varchar(255) externalId
        boolean isManaged
        varchar(128) name
        varchar(128) type
    }

    shared_credentials {
        varchar(36) credentialsId FK
        varchar(36) projectId FK
        varchar(255) role
    }

    shared_credentials }o--|| credentials_entity : "credentialsId"
```
