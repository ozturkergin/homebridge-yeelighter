import {
  LightService,
  LightServiceParameters as LightServiceParameters,
  ConcreteLightService,
  Attributes
} from "./lightservice";

export class WhiteLightService extends LightService implements ConcreteLightService {
  constructor(parameters: LightServiceParameters) {
    super(parameters);
    this.service.displayName = "White Light";

    this.installHandlers();
  }

  private async installHandlers() {
    this.handleCharacteristic(
      this.platform.Characteristic.On,
      async () => {
        const attributes = await this.attributes();
        return attributes.power;
      },
      async (value) => {
        this.setAttributes({ power: value });
        await this.sendCommand("set_power", value ? ["on", "smooth", 500, 0] : ["off", "smooth", 500]);
      }
    );
    this.handleCharacteristic(
      this.platform.Characteristic.Brightness,
      async () => {
        const attributes = await this.attributes();
        return attributes.bright;
      },
      async (value) => {
        if (value > 0) {
          this.setAttributes({ power: true, bright: value });
          await this.ensurePowerMode(0);
          await this.sendAnimatedCommand("set_bright", value);
          this.saveDefaultIfNeeded();
        } else {
          this.setAttributes({ power: false, bright: 0 });
          await this.sendSuddenCommand("set_power", "off");
        }
      }
    );
  }

  public onAttributesUpdated = (newAttributes: Attributes) => {
    this.debug(`white light updated ${JSON.stringify(newAttributes)}`);
    this.updateCharacteristic(this.platform.Characteristic.On, newAttributes.power);
    this.updateCharacteristic(this.platform.Characteristic.Brightness, newAttributes.bright);
  };
}
