import { readFileSync } from 'node:fs';
export const read = name => JSON.parse(readFileSync(new URL('../src/data/' + name + '.json', import.meta.url)));
export const data = Object.fromEntries(
  ['site','profile','experience','education','projects','skills','certifications'].map(name => [name,read(name)])
);
