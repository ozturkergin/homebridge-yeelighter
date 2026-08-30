import {
  LightService,
  LightServiceParameters as LightServiceParameters,
  POWERMODE_HSV,
  convertColorTemperature,
  POWERMODE_CT,
  powerModeFromColorModeAndActiveMode,
  Attributes,
  ConcreteLightService
} from "./lightservice";

export class ColorLightService extends LightService implements ConcreteLightService {
  constructor(parameters: LightServiceParameters) {
    super(parameters);
    this.service.displayName = "Color Light";
    this.installHandlers();
  }

  private async installHandlers() {
    this.handleCharacteristic(
      this.platform.Characteristic.On,
      async () => this.getAttribute("power"),
      async (value) => {
        this.cancelAllDebounces();
        this.setAttributes({ power: value });
        await this.sendCommand(
          "set_power",
          value ? ["on", "smooth", 500, this.powerMode || POWERMODE_HSV] : ["off", "smooth", 500]
        );
      }
    );
    this.handleCharacteristic(
      this.platform.Characteristic.Brightness,
      async () => this.getAttribute("bright"),
      async (value) => {
        this.log(`set brightness to ${value}`);
        if (value > 0) {
          this.setAttributes({ power: true, bright: value });
          await this.sendAnimatedCommand("set_bright", value);
        } else {
          this.cancelAllDebounces();
          this.setAttributes({ power: false, bright: 0 });
          await this.sendSuddenCommand("set_power", "off");
          this.log(`set brightness to 0, power off`);
        }
        this.saveDefaultIfNeeded();
      }
    );
    if (this.platform.config.ctforcolor) {
      const characteristic = this.handleCharacteristic(
        this.platform.Characteristic.ColorTemperature,
        async () => {
          const attributes = await this.attributes();
          this.debug(`getCT: ${JSON.stringify(attributes)} -> ${convertColorTemperature(attributes.ct)}`);
          return convertColorTemperature(attributes.ct);
        },
        async (value) => {
          const kelvin = convertColorTemperature(value);
          await this.ensurePowerMode(POWERMODE_CT);
          this.log(`setCT: ${convertColorTemperature(value)}`);
          this.setAttributes({ power: true, ct: kelvin });
          await this.sendAnimatedCommand("set_ct_abx", kelvin);
          this.updateColorFromCT(value);
          this.saveDefaultIfNeeded();
        }
      );
      characteristic.setProps({
        ...characteristic.props,
        maxValue: convertColorTemperature(this.specs.colorTemperature.min),
        minValue: convertColorTemperature(this.specs.colorTemperature.max)
      });
    }
    this.handleCharacteristic(
      this.platform.Characteristic.Hue,
      async () => {
        const attributes = await this.attributes();
        this.debug(`getHue: ${JSON.stringify(attributes)}`);
        return attributes.hue;
      },
      async (value) => {
        this.lastHue = value;
        await this.setHSV();
      }
    );
    this.handleCharacteristic(
      this.platform.Characteristic.Saturation,
      async () => {
        const attributes = await this.attributes();
        this.debug(`getSat: ${JSON.stringify(attributes)}`);
        return attributes.sat;
      },
      async (value) => {
        this.lastSat = value;
        await this.setHSV();
      }
    );
  }

  public onAttributesUpdated = (newAttributes: Attributes) => {
    this.debug(`color light updated ${JSON.stringify(newAttributes)}`);
    this.powerMode = powerModeFromColorModeAndActiveMode(newAttributes.color_mode, newAttributes.active_mode);
    if (this.powerMode === POWERMODE_HSV) {
      this.updateCharacteristic(this.platform.Characteristic.Saturation, newAttributes.sat);
      this.updateCharacteristic(this.platform.Characteristic.Hue, newAttributes.hue);
    }
    if (this.powerMode === POWERMODE_CT) {
      this.updateCharacteristic(
        this.platform.Characteristic.ColorTemperature,
        convertColorTemperature(newAttributes.ct)
      );
    }
    this.updateCharacteristic(this.platform.Characteristic.Brightness, newAttributes.bright);
    this.updateCharacteristic(this.platform.Characteristic.On, newAttributes.power);
  };
}
