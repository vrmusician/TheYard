// Altspace page snippet: a dark inner dome with a lightweight procedural starfield.
(() => {
  const handled = new WeakSet();

  const vector = (element, name, fallback) => {
    const values = (element.getAttribute(name) || fallback).trim().split(/[ ,]+/).map(Number);
    if (values.length !== 3 || values.some(value => !Number.isFinite(value))) {
      console.warn(`[night-sky-dome] Invalid ${name}; using ${fallback}.`);
      return fallback.split(/[ ,]+/).map(Number);
    }
    return values;
  };

  async function build(element) {
    if (handled.has(element)) return;
    handled.add(element);
    const center = vector(element, "center", "25 0 25");
    const radiusValue = Number(element.getAttribute("radius") || 45);
    const radius = Number.isFinite(radiusValue) ? Math.max(10, radiusValue) : 80;
    const countValue = Number(element.getAttribute("stars") || 144);
    const starCount = Number.isFinite(countValue) ? Math.max(0, Math.min(180, Math.floor(countValue))) : 96;
    const centerVector = new BS.Vector3(...center);

    const dome = new BS.GameObject({
      name: "Castle Night Sky Dome",
      localPosition: centerVector
    });
    await dome.Async();
    await dome.AddComponent(new BS.Sphere({
      radius,
      widthSegments: 64,
      heightSegments: 32,
      thetaStart: 0,
      thetaLength: Math.PI / 2
    }));
    await dome.AddComponent(new BS.Material({
      color: new BS.Vector4(0.035, 0.075, 0.24, 1),
      side: BS.MaterialSide.Double
    }));

    // Spread stars evenly across the upper hemisphere; all are slightly inside the shell.
    let seed = Number(element.getAttribute("seed") || 74129) >>> 0;
    const random = () => {
      seed = (1664525 * seed + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const starColors = [
      new BS.Vector4(1, 1, 1, 1),
      new BS.Vector4(0.78, 0.88, 1, 1),
      new BS.Vector4(1, 0.91, 0.72, 1)
    ];
    for (let index = 0; index < starCount; index++) {
      const yUnit = 0.025 + random() * 0.975;
      const azimuth = random() * Math.PI * 2;
      const ring = Math.sqrt(1 - yUnit * yUnit);
      const distance = radius - 0.45;
      const size = 0.12 + random() * 0.12;
      const star = new BS.GameObject({
        name: `Night Sky Star ${index + 1}`,
        localPosition: new BS.Vector3(
          center[0] + Math.cos(azimuth) * ring * distance,
          center[1] + yUnit * distance,
          center[2] + Math.sin(azimuth) * ring * distance
        )
      });
      await star.Async();
      await star.AddComponent(new BS.Sphere({ radius: size, widthSegments: 6, heightSegments: 4 }));
      await star.AddComponent(new BS.Material({
        color: starColors[Math.floor(random() * starColors.length)],
        side: BS.MaterialSide.Double
      }));
    }
    console.info(`[night-sky-dome] Created a ${radius} m dome with ${starCount} stars at ${center.join(" ")}.`);
  }

  function start() {
    if (!window.BS) return;
    const scene = (BS.Scene || BS.BanterScene).GetInstance();
    const createDome = () => {
    document.querySelectorAll('bs-snippet[name="castle-night-sky"]').forEach(element => {
      build(element).catch(error => console.error("[night-sky-dome] Setup failed:", error));
    });
    };
    if (scene.unityLoaded) createDome();
    else scene.On("unity-loaded", createDome);
  }

  // External snippet scripts can arrive after bs-loaded has already fired.
  if (window.BS) start();
  else window.addEventListener("bs-loaded", start, { once: true });
})();
