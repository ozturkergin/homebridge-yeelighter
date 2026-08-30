"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BackgroundLightService = void 0;
const lightservice_1 = require("./lightservice");
class BackgroundLightService extends lightservice_1.LightService {
    constructor(parameters) {
        super(parameters, "background");
        this.onAttributesUpdated = (newAttributes) => {
            this.debug(`backlight updated ${JSON.stringify(newAttributes)}`);
            this.powerMode = (0, lightservice_1.powerModeFromColorModeAndActiveMode)(newAttributes.bg_lmode, 0);
            this.updateCharacteristic(this.platform.Characteristic.Saturation, newAttributes.bg_sat);
            this.updateCharacteristic(this.platform.Characteristic.Hue, newAttributes.bg_hue);
            this.updateCharacteristic(this.platform.Characteristic.On, newAttributes.bg_power);
            this.updateCharacteristic(this.platform.Characteristic.Brightness, newAttributes.bg_bright);
        };
        this.service.displayName = "Background Light";
        this.installHandlers();
    }
    async installHandlers() {
        this.handleCharacteristic(this.platform.Characteristic.On, async () => this.getAttribute("bg_power"), async (value) => {
            this.setAttributes({ bg_power: value });
            if (this.platform.config.faultyYeelightBackgroundToggling && value) {
                // We have to set lastSat & lastHue as it is used by setHSV command
                if (this.lastSat === undefined) {
                    this.lastSat = await this.getAttribute("bg_sat");
                }
                if (this.lastHue === undefined) {
                    this.lastHue = await this.getAttribute("bg_hue");
                }
                // Then to workaround issue with turning the light ON, we send set_scene command with built-in scene id 9_055_202
                await this.sendCommandPromiseWithErrorHandling("bg_set_scene", ["color", 9055202, -1]);
                // And to get the colors we wanted, not the one from the scene, we send set_hsv command
                await this.setHSV("bg_");
            }
            else if (value) {
                await this.sendCommandPromiseWithErrorHandling("bg_set_power", [
                    "on",
                    "smooth",
                    500,
                    lightservice_1.POWERMODE_HSV
                ]);
            }
            else {
                await this.sendCommandPromiseWithErrorHandling("bg_set_power", [
                    "off",
                    "smooth",
                    500
                ]);
            }
        });
        this.handleCharacteristic(this.platform.Characteristic.Brightness, async () => this.getAttribute("bg_bright"), async (value) => {
            if (value > 0) {
                this.log(`set bg brightness to ${value}`);
                this.setAttributes({ bg_power: true, bg_bright: value });
                await this.sendAnimatedCommand("bg_set_bright", value);
            }
            else {
                this.log(`set brightness to 0, power off`);
                this.cancelAllDebounces();
                this.setAttributes({ bg_power: false, bg_bright: 0 });
                await this.sendSuddenCommand("bg_set_power", "off");
            }
            this.saveDefaultIfNeeded();
        });
        if (this.platform.config.ctforcolor === undefined || this.platform.config.ctforcolor) {
            const characteristic = this.handleCharacteristic(this.platform.Characteristic.ColorTemperature, async () => {
                const ct = await this.getAttribute("bg_ct");
                return (0, lightservice_1.convertColorTemperature)(ct);
            }, async (value) => {
                await this.ensurePowerMode(lightservice_1.POWERMODE_CT, "bg_");
                this.log(`setCT ${(0, lightservice_1.convertColorTemperature)(value)}`);
                this.setAttributes({ bg_power: true, bg_ct: (0, lightservice_1.convertColorTemperature)(value) });
                await this.sendAnimatedCommand("bg_set_ct_abx", (0, lightservice_1.convertColorTemperature)(value));
                this.updateColorFromCT(value);
                this.saveDefaultIfNeeded();
            });
            characteristic.setProps({
                ...characteristic.props,
                maxValue: (0, lightservice_1.convertColorTemperature)(this.specs.colorTemperature.min),
                minValue: (0, lightservice_1.convertColorTemperature)(this.specs.colorTemperature.max)
            });
        }
        this.handleCharacteristic(this.platform.Characteristic.Hue, async () => this.getAttribute("bg_hue"), async (value) => {
            this.lastHue = value;
            await this.setHSV("bg_");
        });
        this.handleCharacteristic(this.platform.Characteristic.Saturation, async () => this.getAttribute("bg_sat"), async (value) => {
            this.lastSat = value;
            await this.setHSV("bg_");
        });
    }
}
exports.BackgroundLightService = BackgroundLightService;
//# sourceMappingURL=backgroundlightservice.js.map