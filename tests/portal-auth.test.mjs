import test from 'node:test';
import assert from 'node:assert/strict';
import {AUTH_PENDING, validateAuth, createAuthActions} from '../design-proposals/portal-auth-model.mjs';

const values = {email: ' trader@example.com ', name: 'Trader Example', password: 'eight-chars', confirm: 'eight-chars'};
test('registration validates email, name, password length and matching confirmation', () => {
  assert.equal(validateAuth('signup', values), '');
  for (const changes of [{email:'wrong'}, {name:' '}, {password:'short'}, {confirm:'different'}]) {
    assert.ok(validateAuth('signup', {...values, ...changes}));
  }
  assert.equal(validateAuth('login', {email: values.email, password:'a'}), '');
  assert.equal(validateAuth('recover', {email: values.email}), '');
});
test('unconfigured auth never claims an account or recovery email was created', async () => {
  const submit = createAuthActions(null, 'https://example.com/');
  for (const mode of ['login','signup','recover']) await assert.rejects(submit(mode, values), {message: AUTH_PENDING});
});
test('future adapter routes requests to Supabase Auth without persisting passwords or granting roles', async () => {
  const calls = [];
  const auth = Object.fromEntries(['signInWithPassword','signUp','resetPasswordForEmail'].map(method => [method, async (...args) => {calls.push([method,...args]); return {data:{},error:null};}]));
  const submit = createAuthActions({auth}, 'https://example.com/');
  for (const mode of ['login','signup','recover']) await submit(mode, values);
  assert.deepEqual(calls, [
    ['signInWithPassword', {email:'trader@example.com',password:values.password}],
    ['signUp', {email:'trader@example.com',password:values.password,options:{emailRedirectTo:'https://example.com/',data:{full_name:values.name}}}],
    ['resetPasswordForEmail','trader@example.com',{redirectTo:'https://example.com/'}]
  ]);
  await assert.rejects(submit('signup', {...values,confirm:'wrong'}));
  assert.equal(calls.length, 3);
});
