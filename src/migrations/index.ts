import * as migration_20260312_112202 from './20260312_112202';
import * as migration_20260312_171456 from './20260312_171456';
import * as migration_20260312_182800 from './20260312_182800';
import * as migration_20260313_133500 from './20260313_133500';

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
];
