# homebridge-yeelighter-ergin

This is a fork of the original [homebridge-yeelighter](https://github.com/cellcortex/homebridge-yeelighter) project by Thomas Kroeber, maintained by Ergin.

## About the Project
`homebridge-yeelighter-ergin` is a Homebridge platform plugin that provides Yeelight support for Homebridge (https://github.com/nfarina/homebridge), focusing particularly on supporting special features of Yeelight ceiling lights.

### Key Features
* **Background Light Support**: Exposes the ambient background light of supported Yeelight models as a secondary service.
* **Moonlight Mode**: Integrates moonlight mode into the brightness scale, where the lower 50% of the slider is reserved for moonlight brightness, and the upper 50% uses normal light mode.
* **Adaptive Control & Custom Overrides**: Allows fine-tuning of light properties (RGB color, ambient settings, moonlight range, color temperature ranges, etc.) via individual device configs.

---

## Installation

### Standard Installation

Install this plugin globally using `npm`:
```bash
npm install -g homebridge-yeelighter-ergin
```

### Installation from GitHub Releases (`.tgz` file)

If you are running the Homebridge service (`hb-service`), you can install this plugin directly from the compiled tarball (`.tgz`) hosted on GitHub (e.g. from your repository releases):

```bash
hb-service add homebridge-yeelighter-ergin@https://github.com/ozturkergin/homebridge-yeelighter/releases/download/v1.0.0/homebridge-yeelighter-ergin-1.0.0.tgz
```

Alternatively, you can install it globally via `npm` directly from the `.tgz` URL:
```bash
npm install -g https://github.com/ozturkergin/homebridge-yeelighter/releases/download/v1.0.0/homebridge-yeelighter-ergin-1.0.0.tgz
```

---

## Configuration

Add the platform config to your `config.json` inside Homebridge:

```json
"platforms": [
  {
    "platform": "Yeelighter",
    "name": "Yeelighter",
    "timeout": 2000,
    "interval": 60000
  }
]
```

For advanced configuration options, including manual IP configurations and custom light overrides, please refer to the original project's documentation.

---

## Links & Attribution
* **Project Repository**: [https://github.com/ozturkergin/homebridge-yeelighter](https://github.com/ozturkergin/homebridge-yeelighter)
* **Author of this Fork**: [Ergin](https://github.com/ozturkergin)
* **Original Repository**: [https://github.com/cellcortex/homebridge-yeelighter](https://github.com/cellcortex/homebridge-yeelighter)
* **Original Author**: [Thomas Kroeber (cellcortex)](https://github.com/cellcortex)

## License
Licensed under the [MIT License](LICENSE).
