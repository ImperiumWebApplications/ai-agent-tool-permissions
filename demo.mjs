import { ToolGateway, sampleOrders } from './tool-gateway.mjs';
const gateway = new ToolGateway({ orders: sampleOrders });
const context = { tenantId: 'shop-a', userId: 'demo-user-a', sessionId: 'demo-session' };
const calls = [
  { name: 'get_order_status', arguments: { orderId: 'ORD-101' } },
  { name: 'get_order_status', arguments: { orderId: 'ORD-102' } },
  { name: 'issue_refund', arguments: { orderId: 'ORD-101' } },
  { name: 'get_order_status', arguments: { orderId: 'ORD-101' } },
];
for (const call of calls) console.log(JSON.stringify(gateway.execute(context, call)));
console.log('audit:', JSON.stringify(gateway.audit));
