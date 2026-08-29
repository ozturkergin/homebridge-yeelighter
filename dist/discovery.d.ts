import { EventEmitter } from "node:events";
import dgram from "node:dgram";
export declare class Discovery extends EventEmitter {
    socket: dgram.Socket;
    private interval?;
    constructor();
    discover(): void;
    listen(): void;
    onMessage: (response: Buffer) => void;
}
//# sourceMappingURL=discovery.d.ts.map