# user

## Table Definition

```sql
CREATE TABLE "user" (
    "id" varchar(36) PRIMARY KEY NOT NULL,
    "email" varchar(254),
    "firstName" varchar(32),
    "lastName" varchar(32),
    "password" varchar,
    "personalizationAnswers" text,
    "createdAt" datetime(3) NOT NULL DEFAULT (STRFTIME('%Y-%m-%d %H:%M:%f', 'NOW')),
    "updatedAt" datetime(3) NOT NULL DEFAULT (STRFTIME('%Y-%m-%d %H:%M:%f', 'NOW')),
    "settings" text,
    "apiKey" varchar,
    "role" varchar(20) NOT NULL DEFAULT ('global:member'),
    "mfaSecret" varchar,
    "mfaRecoveryCodes" text NOT NULL DEFAULT (''),
    "mfaEnabled" boolean NOT NULL DEFAULT (0),
    "disabled" boolean NOT NULL DEFAULT (0),
    "lastSeenAt" datetime
)
```

## Columns

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| apiKey | varchar | Yes | | |
| createdAt | datetime(3) | No | (STRFTIME('%Y-%m-%d %H:%M:%f', 'NOW')) | |
| disabled | boolean | No | (0) | |
| email | varchar(254) | Yes | | |
| firstName | varchar(32) | Yes | | |
| id | varchar(36) | No | | |
| lastSeenAt | datetime | Yes | | |
| lastName | varchar(32) | Yes | | |
| mfaEnabled | boolean | No | (0) | |
| mfaRecoveryCodes | text | No | ('') | |
| mfaSecret | varchar | Yes | | |
| password | varchar | Yes | | |
| personalizationAnswers | text | Yes | | |
| role | varchar(20) | No | ('global:member') | |
| settings | text | Yes | | |
| updatedAt | datetime(3) | No | (STRFTIME('%Y-%m-%d %H:%M:%f', 'NOW')) | |

## Indexes

| Index Name | Columns | Unique |
|------------|---------|--------|
| IDX_e12875dfb3b1d92d7d7c5377e2 | email | Yes |

## Constraints

| Constraint Name | Type | Columns |
|-----------------|------|---------|
| PRIMARY | PRIMARY KEY | id |

## Relationships

```mermaid
erDiagram
    user {
        varchar_36_ id PK
        varchar apiKey
        datetime_3_ createdAt
        boolean disabled
        varchar_254_ email
        varchar_32_ firstName
        datetime lastSeenAt
        varchar_32_ lastName
        boolean mfaEnabled
        text mfaRecoveryCodes
        varchar mfaSecret
        varchar password
        text personalizationAnswers
        varchar_20_ role
        text settings
        datetime_3_ updatedAt
    }
```
