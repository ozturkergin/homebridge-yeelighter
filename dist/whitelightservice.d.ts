import { LightService, LightServiceParameters as LightServiceParameters, ConcreteLightService, Attributes } from "./lightservice";
export declare class WhiteLightService extends LightService implements ConcreteLightService {
    constructor(parameters: LightServiceParameters);
    private installHandlers;
    onAttributesUpdated: (newAttributes: Attributes) => void;
}
//# sourceMappingURL=whitelightservice.d.ts.map