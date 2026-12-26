const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const file = process.env.DATA_FILE || path.join(__dirname, '../../data/courses.json');
let queue = Promise.resolve();
const fields = ['title', 'instructor', 'level', 'credits'];

function validate(body, partial = false) {
  const errors = [];
  if (!body || typeof body !== 'object' || Array.isArray(body)) return ['Body must be a JSON object'];
  for (const field of fields) {
    if (!Object.hasOwn(body, field)) {
      if (!partial) errors.push(field + ' is required');
      continue;
    }
    const value = body[field];
    if (['title', 'instructor'].includes(field) && (typeof value !== 'string' || !value.trim() || value.length > 100))
      errors.push(field + ' must be a non-empty string of 1–100 characters');
    if (field === 'level' && !['beginner', 'intermediate', 'advanced'].includes(value))
      errors.push('level must be beginner, intermediate or advanced');
    if (field === 'credits' && (!Number.isInteger(value) || value < 1 || value > 10))
      errors.push('credits must be an integer from 1 to 10');
  }
  return errors;
}
function clean(body) {
  return Object.fromEntries(fields.filter(key => Object.hasOwn(body, key)).map(key => [key, body[key]]));
}
async function read() { return JSON.parse(await fs.readFile(file, 'utf8')); }
async function save(records) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file + '.tmp', JSON.stringify(records, null, 2) + '\n');
  await fs.rename(file + '.tmp', file);
}
// Serialize file operations so simultaneous requests cannot overwrite each other.
function transaction(action) {
  const result = queue.then(async () => action(await read()));
  queue = result.catch(() => {});
  return result;
}
const list = level => transaction(records => level === undefined ? records : records.filter(record => record.level === level));
const find = id => transaction(records => records.find(record => record.id === id));
const create = body => transaction(async records => {
  const now = new Date().toISOString();
  const record = { ...clean(body), id: randomUUID(), createdAt: now, updatedAt: now };
  records.push(record);
  await save(records);
  return record;
});
const update = (id, body, partial) => transaction(async records => {
  const index = records.findIndex(record => record.id === id);
  if (index === -1) return null;
  const old = records[index];
  records[index] = { ...(partial ? old : {}), ...clean(body), id: old.id, createdAt: old.createdAt, updatedAt: new Date().toISOString() };
  await save(records);
  return records[index];
});
const remove = id => transaction(async records => {
  const index = records.findIndex(record => record.id === id);
  if (index === -1) return false;
  records.splice(index, 1);
  await save(records);
  return true;
});
module.exports = { validate, list, find, create, update, remove };

