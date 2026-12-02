// Castle Atmosphere external snippet for the SideQuest Creator SDK.
// Creates a world-space UI panel and four adjustable spotlights per snippet element.
(() => {
  const handled = new WeakSet();
  const vec3 = (element, name, fallback) => {
    const values = (element.getAttribute(name) || fallback).trim().split(/[ ,]+/).map(Number);
    if (values.length !== 3 || values.some(value => !Number.isFinite(value))) {
      console.warn(`[castle-atmosphere] Invalid ${name}; using ${fallback}.`);
      return fallback.split(/[ ,]+/).map(Number);
    }
    return values;
  };
  const colorVector = hex => {
    const raw = String(hex).replace(/^#/, "");
    const normalized = raw.length === 3 ? [...raw].map(part => part + part).join("") : raw;
    const value = Number.parseInt(normalized, 16);
    if (!Number.isFinite(value)) return new BS.Vector4(1, 0.78, 0.48, 1);
    return new BS.Vector4(((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255, 1);
  };
  async function build(element) {
    if (handled.has(element)) return;
    handled.add(element);
    const defaults = [
      { position: "-8 5 -8", rotation: "35 45 0" },
      { position: "8 5 -8", rotation: "35 315 0" },
      { position: "-8 5 8", rotation: "35 135 0" },
      { position: "8 5 8", rotation: "35 225 0" }
    ];
    const placements = defaults.map((item, index) => ({
      position: vec3(element, `light-${String.fromCharCode(97 + index)}`, item.position),
      rotation: vec3(element, `rotation-${String.fromCharCode(97 + index)}`, item.rotation)
    }));
    const lightColor = element.getAttribute("color") || "#ffc77a";
    const state = { enabled: element.getAttribute("enabled") !== "false", color: lightColor, intensity: Number(element.getAttribute("intensity") || 3) };
    const range = Number(element.getAttribute("range") || 18);
    const angle = Number(element.getAttribute("spot-angle") || 70);
    const lights = [];

    for (let index = 0; index < placements.length; index++) {
      const placement = placements[index];
      const object = new BS.GameObject({
        name: `Castle Floodlight ${index + 1}`,
        localPosition: new BS.Vector3(...placement.position),
        localEulerAngles: new BS.Vector3(...placement.rotation)
      });
      await object.Async();
      lights.push(await object.AddComponent(new BS.Light({
        type: BS.LightType.Spot,
        color: colorVector(state.color),
        intensity: state.intensity,
        range,
        spotAngle: angle,
        shadows: BS.LightShadows.None,
        enabled: state.enabled
      })));
    }
    const updateLights = () => lights.forEach(light => {
      light.enabled = state.enabled;
      light.color = colorVector(state.color);
      light.intensity = state.intensity;
    });

    const panelPosition = vec3(element, "panel-position", "0 1.5 3");
    const panelRotation = vec3(element, "panel-rotation", "0 0 0");
    const panelObject = new BS.GameObject({
      name: "Castle Atmosphere Controls",
      localPosition: new BS.Vector3(...panelPosition),
      localEulerAngles: new BS.Vector3(...panelRotation)
    });
    await panelObject.Async();
    const ui = new BS.UI(new BS.Vector2(640, 620));
    await panelObject.AddComponent(ui);
    ui.SetBackgroundColor(new BS.Vector4(0.07, 0.10, 0.14, 0.96));

    const card = ui.CreateCard("Castle Atmosphere");
    const body = ui.CreateVerticalContainer(card.container);
    body.style.padding = "20px";
    const note = ui.CreateLabel("Floodlights · four wall spots", body);
    note.style.color = "#B7C5D1";
    note.style.fontSize = "18px";
    const power = ui.CreateToggleWithLabel("Floodlights on", state.enabled, body).toggle;
    power.OnChange(event => { state.enabled = Boolean(event.value); updateLights(); });
    const colorLabel = ui.CreateLabel(`Color: ${state.color.toUpperCase()}`, body);
    colorLabel.style.fontSize = "20px";
    const swatches = ui.CreateHorizontalContainer(body);
    swatches.style.flexDirection = "row";
    swatches.style.flexWrap = "wrap";
    const colors = [
      ["Amber", "#FFC77A"], ["Ice", "#75CFFF"], ["Rose", "#FF6688"],
      ["Violet", "#A879FF"], ["Emerald", "#63E6A5"], ["White", "#FFFFFF"]
    ];
    colors.forEach(([label, value]) => {
      const button = ui.CreateButtonWithText(label, `Set floodlight color to ${label.toLowerCase()}`, swatches);
      button.style.width = "175px";
      button.style.height = "58px";
      button.style.margin = "5px";
      button.style.backgroundColor = value;
      button.style.color = "#101820";
      button.OnClick(() => {
        state.color = value;
        colorLabel.text = `Color: ${value}`;
        updateLights();
      });
    });
    const brightness = ui.CreateSliderWithLabel("Brightness", 0, 8, state.intensity, body).slider;
    brightness.OnChange(event => { state.intensity = Number(event.value); updateLights(); });
    const help = ui.CreateLabel("Move the panel-position and light-a…light-d settings in the snippet Inspector to fit your castle.", body);
    help.style.color = "#B7C5D1";
    help.style.fontSize = "15px";
    console.info("[castle-atmosphere] Panel and four floodlights created.");
  }

  window.addEventListener("bs-loaded", () => {
    document.querySelectorAll('bs-snippet[name="castle-atmosphere"]').forEach(element => {
      build(element).catch(error => console.error("[castle-atmosphere] Setup failed:", error));
    });
  });
})();
