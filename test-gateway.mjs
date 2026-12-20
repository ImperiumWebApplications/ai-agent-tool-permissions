import test from 'node:test';
import assert from 'node:assert/strict';
import { ToolGateway, sampleOrders } from './tool-gateway.mjs';
const context = { tenantId: 'shop-a', userId: 'demo-user-a', sessionId: 'test-session' };
const call = orderId => ({ name: 'get_order_status', arguments: { orderId } });
const create = () => new ToolGateway({ orders: sampleOrders });

test('authorized lookup exposes only status and order ID', () => {
  assert.deepEqual(create().execute(context, call('ORD-101')),
    { ok: true, data: { orderId: 'ORD-101', status: 'shipped' } });
});
test('another user and another tenant get indistinguishable not-found responses', () => {
  const gateway = create();
  for (const id of ['ORD-102', 'ORD-103', 'ORD-999']) {
    assert.deepEqual(gateway.execute(context, call(id)), { ok: false, code: 'NOT_FOUND' });
  }
});
test('model arguments cannot override the trusted user identity', () => {
  const request = call('ORD-102');
  request.arguments.userId = 'demo-user-b';
  assert.equal(create().execute(context, request).code, 'INVALID_ARGUMENTS');
});
test('write tools are not allowed', () => {
  assert.equal(create().execute(context, { name: 'issue_refund', arguments: {} }).code, 'TOOL_NOT_ALLOWED');
});
test('all attempted calls consume the session budget', () => {
  const gateway = create();
  for (let i = 0; i < 3; i++) gateway.execute(context, { name: 'unknown' });
  assert.equal(gateway.execute(context, call('ORD-101')).code, 'BUDGET_EXHAUSTED');
});
test('missing authentication context is rejected', () => {
  assert.equal(create().execute(null, call('ORD-101')).code, 'UNAUTHENTICATED');
});
test('malformed arguments are rejected without throwing', () => {
  for (const args of [null, [], 'ORD-101', { orderId: '../private' }, { orderId: 101 }]) {
    assert.equal(create().execute(context, { name: 'get_order_status', arguments: args }).code, 'INVALID_ARGUMENTS');
  }
});
