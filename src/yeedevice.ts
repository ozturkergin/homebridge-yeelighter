/**
 * Yeelight Device Handling.
 */

import { EventEmitter } from "node:events";
import net from "node:net";

export interface DeviceInfo {
  location: string;
  id: string;
  model: string;
  support: string;
  power: boolean;
  bright: number;
  color_mode: number;
  ct: number;
  rgb: string;
  hue: number;
  sat: number;
  host: string;
  port: number;
  debug: boolean;
  trackedAttributes: string[];
  fw_ver: string;
  name: string;
}

export const EMPTY_DEVICEINFO: DeviceInfo = {
  location: "",
  id: "",
  model: "string",
  support: "string",
  power: false,
  bright: 0,
  color_mode: -1,
  ct: 0,
  rgb: "string",
  hue: 0,
  sat: 0,
  host: "string",
  port: 0,
  debug: false,
  trackedAttributes: [],
  fw_ver: "0.0.0",
  name: "string"
};

export interface Command {
  id: number;
  method: string;
  params: Array<number | string | boolean>;
}

/**
 * Handles the connection to a concrete Yee light.
 */
export class Device extends EventEmitter {
  info: DeviceInfo;
  debug: boolean;
  connected: boolean;
  forceDisconnect: boolean;
  retryTimer?: NodeJS.Timeout;
  socket?: net.Socket;
  rest = "";
  constructor(info: DeviceInfo) {
    super();
    this.info = info;
    this.debug = this.info.debug || false;
    this.connected = false;
    this.forceDisconnect = false;
  }

  reconnect() {
    try {
      this.forceDisconnect = false;
      if (this.socket) {
        this.socket.removeAllListeners();
        this.socket.destroy();
        this.socket = undefined;
      }
      this.connect();
    } catch (error: any) {
      this.socketClosed(error);
    }
  }

  connect() {
    try {
      this.forceDisconnect = false;
      if (this.retryTimer) {
        clearTimeout(this.retryTimer);
        delete this.retryTimer;
      }
      if (this.socket) {
        this.socket.removeAllListeners();
        this.socket.destroy();
      }
      this.socket = new net.Socket({ allowHalfOpen: false });
      this.bindSocket();
      this.socket.connect({ host: this.info.host, port: this.info.port }, () => {
        this.didConnect();
        this.emit("connected");
      });
    } catch (error: any) {
      this.socketClosed(error);
    }
  }

  disconnect(forceDisconnect = true) {
    this.forceDisconnect = forceDisconnect;
    this.connected = false;
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.destroy();
      delete this.socket;
    }
    this.emit("disconnected");
    if (this.forceDisconnect && this.retryTimer) {
      clearTimeout(this.retryTimer);
      delete this.retryTimer;
    }
  }

  bindSocket() {
    if (!this.socket) {
      return;
    }

    this.socket.setKeepAlive(true, 10_000);

    this.socket.on("data", (data) => {
      this.didReceiveResponse(data);
    });

    this.socket.on("error", (error) => {
      this.emit("socketError", error);
      this.socketClosed(error);
    });

    this.socket.on("end", () => {
      this.emit("socketEnd");
      this.socketClosed();
    });

    this.socket.on("close", (hadError) => {
      if (!hadError) {
        this.socketClosed();
      }
    });
  }

  socketClosed(error?: Error) {
    if (this.forceDisconnect) {
      return;
    }

    if (error) {
      this.emit("deviceError", error);
      if (this.debug) {
        console.log(`[${this.info.id}] Socket closed with error "${error.name}", retrying in 5s:`, error.message);
      }
    } else if (this.debug) {
      console.log(`[${this.info.id}] Socket closed, retrying in 5s`);
    }

    this.disconnect(false);

    if (this.retryTimer) {
      clearTimeout(this.retryTimer);
      delete this.retryTimer;
    }
    this.retryTimer = setTimeout(() => {
      this.connect();
    }, 5000);
  }

  didConnect() {
    this.connected = true;
    if (this.retryTimer) {
      clearTimeout(this.retryTimer);
      delete this.retryTimer;
    }
  }

  didReceiveResponse(data: Buffer) {
    const combined = this.rest + data.toString("utf8");
    const dataArray = combined.split("\r\n");
    this.rest = dataArray.pop() || "";
    for (const dataString of dataArray) {
      if (dataString.length === 0) {
        continue;
      }
      try {
        const response = JSON.parse(dataString);
        if (response.id || response.method === "props" || response.method) {
          this.emit("deviceUpdate", response);
        } else if (this.debug) {
          console.log(`[${this.info.id}] Unhandled message:`, dataString);
        }
      } catch (error) {
        console.error(error, dataString);
      }
    }
  }

  sendCommand(data: Command): boolean {
    const cmd = JSON.stringify(data);
    if (this.connected && this.socket && !this.socket.destroyed) {
      try {
        this.socket.write(cmd + "\r\n");
        return true;
      } catch (error: any) {
        this.socketClosed(error);
        return false;
      }
    } else {
      if (this.debug) {
        console.log(`[${this.info.id}] sendCommand called while disconnected, attempting reconnect...`);
      }
      this.reconnect();
      return false;
    }
  }

  updateDevice(device: DeviceInfo) {
    this.info = { ...this.info, ...device };
  }
}
