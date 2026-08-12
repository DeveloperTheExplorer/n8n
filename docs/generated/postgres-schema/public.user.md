# public.user

## Columns

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| apiKey | character varying | Yes | | |
| createdAt | timestamp(3) with time zone | No | | |
| disabled | boolean | No | false | |
| email | character varying(254) | Yes | | |
| firstName | character varying(32) | Yes | | |
| id | uuid | No | | |
| lastSeenAt | timestamp(3) with time zone | Yes | | |
| lastName | character varying(32) | Yes | | |
| mfaEnabled | boolean | No | false | |
| mfaRecoveryCodes | text | No | | |
| mfaSecret | character varying | Yes | | |
| password | character varying | Yes | | |
| personalizationAnswers | json | Yes | | |
| role | character varying(20) | No | 'global:member'::character varying | |
| settings | json | Yes | | |
| updatedAt | timestamp(3) with time zone | No | | |

## Indexes

| Index Name | Columns | Unique | Type |
|------------|---------|--------|------|
| IDX_e12875dfb3b1d92d7d7c5377e2 | email | Yes | btree |
| PK_cace4a159ff9f2512dd42373760 | id | Yes | btree |

## Constraints

| Constraint Name | Type | Columns | References |
|-----------------|------|---------|------------|
| PK_cace4a159ff9f2512dd42373760 | PRIMARY KEY | id | |

## Relationships

```mermaid
erDiagram
    user {
        uuid id PK
        varchar apiKey
        timestamp_3__with_time_zone createdAt
        boolean disabled
        varchar_254_ email
        varchar_32_ firstName
        timestamp_3__with_time_zone lastSeenAt
        varchar_32_ lastName
        boolean mfaEnabled
        text mfaRecoveryCodes
        varchar mfaSecret
        varchar password
        json personalizationAnswers
        varchar_20_ role
        json settings
        timestamp_3__with_time_zone updatedAt
    }
```
