/** Local portfolio demo: validate and authorize model-requested tool calls.
 * No model, external service or production authentication is called here.
 */
export class ToolGateway {
  constructor({ orders, maxCalls = 3 }) {
    this.orders = orders;
    this.maxCalls = maxCalls;
    this.counts = new Map();
    this.audit = [];
  }

  execute(context, call) {
    // Context must be established by the trusted application, never by a model.
    if (!context || typeof context.userId !== 'string' || !context.userId ||
        typeof context.tenantId !== 'string' || !context.tenantId ||
        typeof context.sessionId !== 'string' || !context.sessionId) {
      return { ok: false, code: 'UNAUTHENTICATED' };
    }
    const identity = JSON.stringify([context.tenantId, context.userId, context.sessionId]);
    const used = this.counts.get(identity) ?? 0;
    if (used >= this.maxCalls) return this.record(context, 'unknown', 'BUDGET_EXHAUSTED');
    this.counts.set(identity, used + 1);
    if (!call || call.name !== 'get_order_status') {
      return this.record(context, 'unknown', 'TOOL_NOT_ALLOWED');
    }
    const args = call.arguments;
    if (!args || typeof args !== 'object' || Array.isArray(args) ||
        Object.keys(args).length !== 1 || typeof args.orderId !== 'string' ||
        !/^ORD-[0-9]{3,8}$/.test(args.orderId)) {
      return this.record(context, 'get_order_status', 'INVALID_ARGUMENTS');
    }
    const order = this.orders.find(row => row.id === args.orderId &&
      row.tenantId === context.tenantId && row.userId === context.userId);
    // Same result for missing and unauthorized IDs to avoid disclosing existence.
    if (!order) return this.record(context, 'get_order_status', 'NOT_FOUND');
    this.record(context, 'get_order_status', 'OK');
    return { ok: true, data: { orderId: order.id, status: order.status } };
  }

  record(context, tool, code) {
    // Avoid prompts, order payloads, email addresses and arbitrary model strings.
    this.audit.push({ sessionId: context.sessionId, tool, code });
    return { ok: code === 'OK', code };
  }
}

export const sampleOrders = [
  { id: 'ORD-101', tenantId: 'shop-a', userId: 'demo-user-a', status: 'shipped' },
  { id: 'ORD-102', tenantId: 'shop-a', userId: 'demo-user-b', status: 'processing' },
  { id: 'ORD-103', tenantId: 'shop-b', userId: 'demo-user-a', status: 'pending' },
];
