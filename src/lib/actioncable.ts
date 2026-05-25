type Subscription = {
  unsubscribe: () => void;
};

type ReceivedCallback = (data: unknown) => void;

export class ActionCableConsumer {
  private ws: WebSocket | null = null;
  private subscriptions = new Map<string, ReceivedCallback>();
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private connectPromise: Promise<void> | null = null;
  private intentionallyClosed = false;

  constructor(private url: string) {}

  connect(): Promise<void> {
    if (this.ws?.readyState === WebSocket.OPEN) {
      return Promise.resolve();
    }

    if (this.connectPromise) {
      return this.connectPromise;
    }

    this.intentionallyClosed = false;
    this.connectPromise = new Promise<void>((resolve, reject) => {
      const ws = new WebSocket(this.url);
      this.ws = ws;
      let settled = false;

      ws.onopen = () => {
        settled = true;
        this.connectPromise = null;
        resolve();
      };

      ws.onerror = () => {
        if (!settled) {
          settled = true;
          this.connectPromise = null;
          reject(new Error("WebSocket connection failed"));
        }
      };

      ws.onclose = () => {
        if (this.ws === ws) {
          this.ws = null;
        }
        this.connectPromise = null;

        if (!this.intentionallyClosed) {
          this.scheduleReconnect();
        }
      };

      ws.onmessage = (event) => {
        const data = JSON.parse(event.data as string) as {
          type?: string;
          identifier?: string;
          message?: unknown;
        };

        if (data.type === "ping" || data.type === "welcome") return;

        if (data.type === "confirm_subscription" && data.identifier) return;

        if (data.message && data.identifier) {
          const callback = this.subscriptions.get(data.identifier);
          callback?.(data.message);
        }
      };
    });

    return this.connectPromise;
  }

  subscribe(channel: string, params: Record<string, unknown>, onReceived: ReceivedCallback): Subscription {
    const identifier = JSON.stringify({ channel, ...params });
    this.subscriptions.set(identifier, onReceived);

    void this.connect()
      .then(() => {
        this.send({ command: "subscribe", identifier });
      })
      .catch(() => {
        // connect() schedules a reconnect; subscriptions are restored then.
      });

    return {
      unsubscribe: () => {
        this.subscriptions.delete(identifier);
        this.send({ command: "unsubscribe", identifier });
      },
    };
  }

  perform(channel: string, params: Record<string, unknown>, action: string, data: Record<string, unknown>) {
    const identifier = JSON.stringify({ channel, ...params });
    this.send({ command: "message", identifier, data: { action, ...data } });
  }

  disconnect() {
    this.intentionallyClosed = true;

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    this.connectPromise = null;
    this.subscriptions.clear();
    this.ws?.close();
    this.ws = null;
  }

  private send(payload: Record<string, unknown>) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(payload));
    }
  }

  private scheduleReconnect() {
    if (this.reconnectTimer || this.intentionallyClosed) return;

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;

      void this.connect()
        .then(() => {
          this.subscriptions.forEach((_, identifier) => {
            this.send({ command: "subscribe", identifier });
          });
        })
        .catch(() => {
          // connect() already queued another reconnect via onclose.
        });
    }, 3000);
  }
}

let sharedConsumer: ActionCableConsumer | null = null;
let sharedToken: string | null = null;

export function getCableConsumer(token: string): ActionCableConsumer {
  const wsBase = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:3001/cable";
  const url = `${wsBase}?token=${encodeURIComponent(token)}`;

  if (!sharedConsumer || sharedToken !== token) {
    sharedConsumer?.disconnect();
    sharedConsumer = new ActionCableConsumer(url);
    sharedToken = token;
  }

  return sharedConsumer;
}

export function disconnectCable() {
  sharedConsumer?.disconnect();
  sharedConsumer = null;
  sharedToken = null;
}
