import * as migration_20260312_112202 from './20260312_112202';
import * as migration_20260312_171456 from './20260312_171456';
import * as migration_20260312_182800 from './20260312_182800';
import * as migration_20260313_133500 from './20260313_133500';
import * as migration_20260313_150000 from './20260313_150000';
import * as migration_20260313_165000 from './20260313_165000';
import * as migration_20260316_wiki_schema from './20260316_wiki_schema';
import * as migration_20260316_fix_wiki_subtable_ids from './20260316_fix_wiki_subtable_ids';
import * as migration_20260317_fix_missing_columns from './20260317_fix_missing_columns';
import * as migration_20260317_fix_content_column from './20260317_fix_content_column';

export const migrations = [
  {
    up: migration_20260312_112202.up,
    down: migration_20260312_112202.down,
    name: '20260312_112202'
  },
  {
    up: migration_20260312_171456.up,
    down: migration_20260312_171456.down,
    name: '20260312_171456'
  },
  {
    up: migration_20260312_182800.up,
    down: migration_20260312_182800.down,
    name: '20260312_182800'
  },
  {
    up: migration_20260313_133500.up,
    down: migration_20260313_133500.down,
    name: '20260313_133500'
  },
  {
    up: migration_20260313_150000.up,
    down: migration_20260313_150000.down,
    name: '20260313_150000'
  },
  {
    up: migration_20260313_165000.up,
    down: migration_20260313_165000.down,
    name: '20260313_165000'
  },
  {
    up: migration_20260316_wiki_schema.up,
    down: migration_20260316_wiki_schema.down,
    name: '20260316_wiki_schema'
  },
  {
    up: migration_20260316_fix_wiki_subtable_ids.up,
    down: migration_20260316_fix_wiki_subtable_ids.down,
    name: '20260316_fix_wiki_subtable_ids'
  },
  {
    up: migration_20260317_fix_missing_columns.up,
    down: migration_20260317_fix_missing_columns.down,
    name: '20260317_fix_missing_columns'
  },
  {
    up: migration_20260317_fix_content_column.up,
    down: migration_20260317_fix_content_column.down,
    name: '20260317_fix_content_column'
  },
];
