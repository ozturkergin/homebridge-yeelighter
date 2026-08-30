"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhiteLightService = void 0;
const lightservice_1 = require("./lightservice");
class WhiteLightService extends lightservice_1.LightService {
    constructor(parameters) {
        super(parameters);
        this.onAttributesUpdated = (newAttributes) => {
            this.debug(`white light updated ${JSON.stringify(newAttributes)}`);
            this.updateCharacteristic(this.platform.Characteristic.On, newAttributes.power);
            this.updateCharacteristic(this.platform.Characteristic.Brightness, newAttributes.bright);
        };
        this.service.displayName = "White Light";
        this.installHandlers();
    }
    async installHandlers() {
        this.handleCharacteristic(this.platform.Characteristic.On, async () => {
            const attributes = await this.attributes();
            return attributes.power;
        }, async (value) => {
            this.setAttributes({ power: value });
            await this.sendCommand("set_power", value ? ["on", "smooth", 500, 0] : ["off", "smooth", 500]);
        });
        this.handleCharacteristic(this.platform.Characteristic.Brightness, async () => {
            const attributes = await this.attributes();
            return attributes.bright;
        }, async (value) => {
            if (value > 0) {
                this.setAttributes({ power: true, bright: value });
                await this.ensurePowerMode(0);
                await this.sendAnimatedCommand("set_bright", value);
                this.saveDefaultIfNeeded();
            }
            else {
                this.setAttributes({ power: false, bright: 0 });
                await this.sendSuddenCommand("set_power", "off");
            }
        });
    }
}
exports.WhiteLightService = WhiteLightService;
//# sourceMappingURL=whitelightservice.js.map