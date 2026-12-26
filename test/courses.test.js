const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
test('Courses API and error handling', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'courses-test-'));
  process.env.DATA_FILE = path.join(dir, 'courses.json');
  await fs.copyFile(path.join(__dirname, '../data/courses.json'), process.env.DATA_FILE);
  const server = require('../src/app').listen(0);
  await new Promise(resolve => server.once('listening', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  const request = (url, method = 'GET', body) => fetch(base + url, {method, headers:{'Content-Type':'application/json'}, ...(body === undefined ? {} : {body: JSON.stringify(body)})});
  try {
    assert.equal((await request('/')).status, 200);
    const filtered = await (await request('/api/courses?level=beginner')).json();
    assert.ok(filtered.count > 0);
    assert.ok(filtered.data.every(r => r.level === 'beginner'));
    const body = {title:'Test',instructor:'Teacher',level:'beginner',credits:4};
    let res = await request('/api/courses','POST',body);
    assert.equal(res.status,201);
    assert.ok(res.headers.get('x-request-id'));
    const created = (await res.json()).data;
    const url = '/api/courses/' + created.id;
    assert.equal(res.headers.get('location'),url);
    assert.equal((await request(url)).status,200);
    res = await request(url,'PATCH',{credits:7});
    assert.equal((await res.json()).data.title,'Test');
    assert.equal((await request(url,'PUT',body)).status,200);
    assert.equal((await request('/api/courses/missing','PATCH',{credits:0})).status,400);
    assert.equal((await request('/api/courses','POST',{})).status,400);
    assert.equal((await request('/api/courses','POST',[])).status,400);
    res = await fetch(base+'/api/courses',{method:'POST',headers:{'Content-Type':'application/json'},body:'{'});
    assert.equal(res.status,400);
    res = await request(url,'POST',{});
    assert.equal(res.status,405);
    assert.ok(res.headers.get('allow').includes('PATCH'));
    assert.equal((await request('/unknown')).status,404);
    res = await request(url,'DELETE');
    assert.equal(res.status,204);
    assert.equal(await res.text(),'');
    assert.equal((await request(url)).status,404);
    await fs.writeFile(process.env.DATA_FILE,'broken');
    res = await request('/api/courses');
    assert.equal(res.status,500);
    assert.equal((await res.json()).error.requestId,res.headers.get('x-request-id'));
    await fs.writeFile(process.env.DATA_FILE,'[]');
    assert.equal((await request('/api/courses')).status,200);
  } finally {
    await new Promise(resolve => server.close(resolve));
    await fs.rm(dir,{recursive:true,force:true});
  }
});

