import { EventEmitter } from "node:events";
import dgram from "node:dgram";
/**
 * Handles discovery of yeelight devices using their SSDP multicast protocol
 */
export declare class Discovery extends EventEmitter {
    socket: dgram.Socket;
    constructor();
    discover(): void;
    listen(): void;
    onMessage: (response: any) => void;
}
//# sourceMappingURL=yeediscovery.d.ts.map