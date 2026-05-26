import { Request, Response } from 'express';

interface SSEClient {
  id: string;
  res: Response;
  userId?: number;
  role?: string;
}

const clients: Map<string, SSEClient> = new Map();

export function addSSEClient(id: string, res: Response, userId?: number, role?: string): void {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.flushHeaders();

  const client: SSEClient = { id, res, userId, role };
  clients.set(id, client);

  // Heartbeat every 30s
  const heartbeat = setInterval(() => {
    res.write(': heartbeat\n\n');
  }, 30000);

  res.on('close', () => {
    clearInterval(heartbeat);
    clients.delete(id);
  });

  // Welcome message
  sendToClient(id, 'connected', { message: 'SSE connection established', clientId: id });
}

export function sendToClient(clientId: string, event: string, data: any): boolean {
  const client = clients.get(clientId);
  if (!client) return false;
  client.res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  return true;
}

export function broadcast(event: string, data: any, filter?: (c: SSEClient) => boolean): void {
  clients.forEach((client) => {
    if (!filter || filter(client)) {
      client.res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    }
  });
}

export function broadcastToRole(role: string, event: string, data: any): void {
  broadcast(event, data, (c) => c.role === role);
}

export function broadcastToUser(userId: number, event: string, data: any): void {
  broadcast(event, data, (c) => c.userId === userId);
}

export function getConnectedCount(): number {
  return clients.size;
}

export function sseHandler(req: Request, res: Response): void {
  const clientId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const userId = (req as any).user?.id;
  const role = (req as any).user?.role;
  addSSEClient(clientId, res, userId, role);
}
