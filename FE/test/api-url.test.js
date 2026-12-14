import test from 'node:test';
import assert from 'node:assert/strict';
import axios from 'axios';
import {apiBase, apiPath} from '../src/api-url.js';
for (const base of ['', '/api', 'https://example.onrender.com', 'https://example.onrender.com/api/', 'https://example.onrender.com/api/api']) {
  test(`API paths with base ${base || '(local)'}`, () => {
    const client = axios.create({baseURL: apiBase(base)});
    for (const endpoint of ['/auth/login','/auth/register','/auth/me','/vehicles','/vehicles/catalog','/vehicles/123','/locations/search?q=Delhi','/trips/simulate','/trips','/stations','/sessions','/dashboard','/health']) {
      const expected = (base.startsWith('https:') ? 'https://example.onrender.com' : '') + '/api' + endpoint;
      assert.equal(client.getUri({url:apiPath(endpoint)}),expected);
      assert.equal(client.getUri({url:apiPath('/api'+endpoint)}),expected);
    }
  });
}
test('reject external request URLs',()=>assert.throws(()=>apiPath('https://other.example/auth')));
