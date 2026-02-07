/**
 * OpenClaw Gateway WebSocket Client
 * 
 * Connects to the local OpenClaw Gateway via WebSocket protocol.
 * Handles authentication, message framing, and reconnection.
 */

import { EventEmitter } from 'events';

// ─── Types ───

export interface GatewayConfig {
  url: string;
  token?: string;
  reconnect?: boolean;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
}

export interface GatewayMessage {
  type: string;
  id?: string;
  payload?: Record<string, unknown>;
  error?: string;
}

export interface CronJob {
  jobId: string;
  name?: string;
  schedule: {
    kind: 'at' | 'every' | 'cron';
    atMs?: number;
    everyMs?: number;
    anchorMs?: number;
    expr?: string;
    tz?: string;
  };
  payload: {
    kind: 'systemEvent' | 'agentTurn';
    text?: string;
    message?: string;
    model?: string;
    thinking?: string;
    timeoutSeconds?: number;
    deliver?: boolean;
    channel?: string;
    to?: string;
  };
  sessionTarget: 'main' | 'isolated';
  enabled: boolean;
}

export interface SessionInfo {
  sessionKey: string;
  kind: string;
  label?: string;
  lastActivity?: string;
  messages?: Array<{
    role: string;
    content: string;
    timestamp?: string;
  }>;
}

export type ConnectionState = 'disconnected' | 'connecting' | 'connected' | 'error';

// ─── Gateway Client ───

export class GatewayClient extends EventEmitter {
  private ws: WebSocket | null = null;
  private config: Required<GatewayConfig>;
  private state: ConnectionState = 'disconnected';
  private reconnectAttempts = 0;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private pendingRequests = new Map<string, {
    resolve: (value: unknown) => void;
    reject: (error: Error) => void;
    timeout: NodeJS.Timeout;
  }>();
  private messageId = 0;

  constructor(config: GatewayConfig) {
    super();
    this.config = {
      url: config.url,
      token: config.token || '',
      reconnect: config.reconnect ?? true,
      reconnectInterval: config.reconnectInterval ?? 5000,
      maxReconnectAttempts: config.maxReconnectAttempts ?? 10,
    };
  }

  // ─── Connection ───

  async connect(): Promise<void> {
    if (this.state === 'connected' || this.state === 'connecting') {
      return;
    }

    this.state = 'connecting';
    this.emit('stateChange', this.state);

    return new Promise((resolve, reject) => {
      try {
        // In Node.js, use ws package
        const WebSocketImpl = typeof window !== 'undefined' 
          ? WebSocket 
          : require('ws');
        
        const wsUrl = new URL(this.config.url);
        if (this.config.token) {
          wsUrl.searchParams.set('token', this.config.token);
        }

        this.ws = new WebSocketImpl(wsUrl.toString());

        this.ws.onopen = () => {
          this.state = 'connected';
          this.reconnectAttempts = 0;
          this.emit('stateChange', this.state);
          this.emit('connected');
          resolve();
        };

        this.ws.onclose = (event) => {
          this.state = 'disconnected';
          this.emit('stateChange', this.state);
          this.emit('disconnected', event);
          this.handleReconnect();
        };

        this.ws.onerror = (error) => {
          this.state = 'error';
          this.emit('stateChange', this.state);
          this.emit('error', error);
          if (this.state === 'connecting') {
            reject(error);
          }
        };

        this.ws.onmessage = (event) => {
          this.handleMessage(event.data);
        };
      } catch (error) {
        this.state = 'error';
        this.emit('stateChange', this.state);
        reject(error);
      }
    });
  }

  disconnect(): void {
    this.config.reconnect = false;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.state = 'disconnected';
    this.emit('stateChange', this.state);
  }

  private handleReconnect(): void {
    if (!this.config.reconnect) return;
    if (this.reconnectAttempts >= this.config.maxReconnectAttempts) {
      this.emit('maxReconnectAttempts');
      return;
    }

    this.reconnectAttempts++;
    this.emit('reconnecting', this.reconnectAttempts);

    this.reconnectTimer = setTimeout(() => {
      this.connect().catch(() => {
        // Reconnect failed, will try again
      });
    }, this.config.reconnectInterval);
  }

  // ─── Message Handling ───

  private handleMessage(data: string): void {
    try {
      const message: GatewayMessage = JSON.parse(data);
      
      // Check if this is a response to a pending request
      if (message.id && this.pendingRequests.has(message.id)) {
        const pending = this.pendingRequests.get(message.id)!;
        clearTimeout(pending.timeout);
        this.pendingRequests.delete(message.id);
        
        if (message.error) {
          pending.reject(new Error(message.error));
        } else {
          pending.resolve(message.payload);
        }
        return;
      }

      // Emit as event
      this.emit('message', message);
      if (message.type) {
        this.emit(message.type, message.payload);
      }
    } catch (error) {
      this.emit('parseError', error);
    }
  }

  private async send<T = unknown>(
    type: string, 
    payload?: Record<string, unknown>,
    timeout = 30000
  ): Promise<T> {
    if (!this.ws || this.state !== 'connected') {
      throw new Error('Not connected to gateway');
    }

    const id = `msg_${++this.messageId}`;
    const message: GatewayMessage = { type, id, payload };

    return new Promise((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        this.pendingRequests.delete(id);
        reject(new Error(`Request timeout: ${type}`));
      }, timeout);

      this.pendingRequests.set(id, {
        resolve: resolve as (value: unknown) => void,
        reject,
        timeout: timeoutId,
      });

      this.ws!.send(JSON.stringify(message));
    });
  }

  // ─── API Methods ───

  getState(): ConnectionState {
    return this.state;
  }

  // Status
  async getStatus(): Promise<Record<string, unknown>> {
    return this.send('status');
  }

  // Cron Jobs
  async cronList(includeDisabled = false): Promise<CronJob[]> {
    const result = await this.send<{ jobs: CronJob[] }>('cron.list', { includeDisabled });
    return result.jobs || [];
  }

  async cronAdd(job: Omit<CronJob, 'jobId'>): Promise<CronJob> {
    return this.send('cron.add', { job });
  }

  async cronUpdate(jobId: string, patch: Partial<CronJob>): Promise<CronJob> {
    return this.send('cron.update', { jobId, patch });
  }

  async cronRemove(jobId: string): Promise<void> {
    return this.send('cron.remove', { jobId });
  }

  async cronRun(jobId: string): Promise<void> {
    return this.send('cron.run', { jobId });
  }

  async cronRuns(jobId: string): Promise<unknown[]> {
    const result = await this.send<{ runs: unknown[] }>('cron.runs', { jobId });
    return result.runs || [];
  }

  // Sessions
  async sessionsList(options?: {
    kinds?: string[];
    limit?: number;
    messageLimit?: number;
    activeMinutes?: number;
  }): Promise<SessionInfo[]> {
    const result = await this.send<{ sessions: SessionInfo[] }>('sessions.list', options);
    return result.sessions || [];
  }

  async sessionsHistory(sessionKey: string, options?: {
    limit?: number;
    includeTools?: boolean;
  }): Promise<unknown[]> {
    const result = await this.send<{ messages: unknown[] }>('sessions.history', {
      sessionKey,
      ...options,
    });
    return result.messages || [];
  }

  async sessionsSend(options: {
    sessionKey?: string;
    label?: string;
    message: string;
    timeoutSeconds?: number;
  }): Promise<unknown> {
    return this.send('sessions.send', options);
  }

  async sessionsSpawn(options: {
    task: string;
    label?: string;
    agentId?: string;
    model?: string;
    thinking?: string;
    runTimeoutSeconds?: number;
    cleanup?: 'delete' | 'keep';
  }): Promise<{ sessionKey: string }> {
    return this.send('sessions.spawn', options);
  }

  // Wake
  async wake(text: string, mode: 'now' | 'next-heartbeat' = 'now'): Promise<void> {
    return this.send('cron.wake', { text, mode });
  }

  // Gateway Control
  async restart(reason?: string): Promise<void> {
    return this.send('gateway.restart', { reason });
  }

  async getConfig(): Promise<unknown> {
    return this.send('gateway.config.get');
  }
}

// ─── Singleton Instance ───

let gatewayInstance: GatewayClient | null = null;

export function getGatewayClient(): GatewayClient {
  if (!gatewayInstance) {
    const url = process.env.OPENCLAW_GATEWAY_URL || 'ws://127.0.0.1:18789';
    const token = process.env.OPENCLAW_GATEWAY_TOKEN;
    
    gatewayInstance = new GatewayClient({
      url,
      token,
      reconnect: true,
    });
  }
  return gatewayInstance;
}

// Auto-connect in development
if (process.env.NODE_ENV === 'development') {
  // Delay to avoid connecting during SSR
  if (typeof window !== 'undefined') {
    setTimeout(() => {
      getGatewayClient().connect().catch(console.error);
    }, 1000);
  }
}
