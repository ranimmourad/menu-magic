import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const migration = readFileSync(
  resolve(process.cwd(), 'drizzle/migrations/0002_restrict_category_writes_to_admins.sql'),
  'utf8',
);

describe('Category write permissions', () => {
  it('requires a manager to change or delete existing categories', () => {
    expect(migration).toMatch(/ALTER POLICY auth_write_categories ON public\.categories\s+USING \(public\.has_role\(auth\.uid\(\), 'admin'::public\.app_role\)\)/);
  });

  it('requires a manager to add or update categories', () => {
    expect(migration).toMatch(/WITH CHECK \(public\.has_role\(auth\.uid\(\), 'admin'::public\.app_role\)\)/);
  });

  it('preserves the public category and daily menu read policies', () => {
    expect(migration).not.toMatch(/(?:ALTER|DROP) POLICY (?:public_read_categories|"Anyone reads daily menu")/);
    expect(migration).not.toMatch(/REVOKE/);
  });
});