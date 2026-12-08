
/*
  MISSUSE
  CONTINUOUS IMAGE DEGRADATION SYSTEM

  Procedurally generated moving images.
  No source footage.
  No predetermined visual sequence.

  Image synthesis / magnification / interference /
  printing / compression / aspect ratio distortion.
*/


// ============================================================
// EDIT VISUAL SETTINGS HERE
// ============================================================

const PRINT_SETTINGS = {
// ====================================================
// PHOTOGRAPHED SCREEN TEXTURE
// ====================================================

screenTexture: true,

// Strength of visible RGB subpixels
subpixelStrength: 0.48,

// Width of individual screen subpixels
subpixelSize: 1.2,

// Irregular coloured sensor grain
chromaticGrain: 0.38,

// Colour separation around photographic edges
chromaticAberration: 0.85,

// Interference between screen and camera
moireStrength: 0.16,

moireScale: 0.72,

// Physical screen scan lines
screenScanlines: 0.01,

// Small variations in pixel brightness
pixelImperfection: 0.18,
  // Rendering speed
  fps: 3,

  // Internal portrait image resolution
  sourceWidth: 320,
  sourceHeight: 420,

  // Extreme image magnification
  zoom: 7.5,

  // Camera drifting across the imaginary image
  driftSpeed: 0.082,

  // Speed of structural mutation
  morphSpeed: 0.085,

  // How frequently new image structures emerge
  regenerationSeconds: 36,

  // How gradually they dissolve into one another
  dissolveSeconds: 22,

  // Tonal treatment
  contrast: 3.2,
  blackCrush: 0.16,
  whiteCrush: 0.12,

  // Surface treatment
  grain: 0.36,
  dotSize: 3.6,
  registration: 0.8,

  // Digital compression artefacts
  compression: 0.32,
  blockSize: 8,

  // Horizontal scanning imperfections
  scanDamage: 0.18,

  // Subtle image persistence
  persistence: 0.13,

  // Restrained colour contamination
  colour: true,

  // Overall colour strength
  colourStrength: 0.32,

  // Amount of vertical image information
  // squeezed into the horizontal strip
  squash: 1.0

};


// ============================================================
// MOVING PRINT CLASS
// ============================================================

class MovingPrint {

  constructor() {

    this.canvas = document.createElement("canvas");

    this.ctx = this.canvas.getContext("2d", {
      alpha: false
    });

    this.buffer = document.createElement("canvas");

    this.bctx = this.buffer.getContext("2d", {
      alpha: false
    });

    this.w = 0;
    this.h = 0;

    this.displayW = 0;
    this.displayH = 0;

    this.last = -Infinity;

    this.startTime = performance.now();

    this.seed = Math.random() * 100000;

    this.imageData = null;

    this.fieldData = null;

    this.grainData = null;

    this.fieldW = 0;
    this.fieldH = 0;

    this.hasFrame = false;

    this.reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

  }


  // ==========================================================
  // INTERNAL RESOLUTION
  // ==========================================================

  resize(w, h) {

    this.displayW = w;
    this.displayH = h;

    const s = PRINT_SETTINGS;

    /*
      Deliberately ignore the aspect ratio
      of the destination rectangle.

      The image is generated as a tall frame.

      sketchC.js then stretches the whole
      frame into the narrow horizontal strip.
    */

    const newW = Math.max(
      32,
      Math.round(s.sourceWidth)
    );

    const newH = Math.max(
      32,
      Math.round(s.sourceHeight * s.squash)
    );

    if (
      this.imageData &&
      this.w === newW &&
      this.h === newH
    ) {
      return;
    }

    this.w = newW;
    this.h = newH;

    this.canvas.width = this.w;
    this.canvas.height = this.h;

    this.buffer.width = this.w;
    this.buffer.height = this.h;

    this.imageData = this.bctx.createImageData(
      this.w,
      this.h
    );

    this.fieldW = Math.max(
      24,
      Math.ceil(this.w / 5)
    );

    this.fieldH = Math.max(
      24,
      Math.ceil(this.h / 5)
    );

    this.fieldData = new Float32Array(
      this.fieldW * this.fieldH
    );

    this.grainData = new Float32Array(
      this.w * this.h
    );

    for (let i = 0; i < this.grainData.length; i++) {

      this.grainData[i] = Math.random() - 0.5;

    }

    this.last = -Infinity;

    this.hasFrame = false;

  }


  // ==========================================================
  // MATHEMATICAL UTILITIES
  // ==========================================================

  clamp(v, a = 0, b = 1) {

    return Math.max(a, Math.min(b, v));

  }


  mix(a, b, t) {

    return a + (b - a) * t;

  }


  fract(v) {

    return v - Math.floor(v);

  }


  smooth(v) {

    v = this.clamp(v);

    return v * v * (3 - 2 * v);

  }


  hash(x, y, z = 0) {

    return this.fract(

      Math.sin(

        x * 127.1 +
        y * 311.7 +
        z * 74.73

      ) * 43758.5453123

    );

  }


  // ==========================================================
  // CONTINUOUS THREE-DIMENSIONAL NOISE
  // ==========================================================

  noise3(x, y, z, seed = 0) {

    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const iz = Math.floor(z);

    const fx = this.smooth(x - ix);
    const fy = this.smooth(y - iy);
    const fz = this.smooth(z - iz);

    const a = this.hash(
      ix, iy, iz + seed
    );

    const b = this.hash(
      ix + 1, iy, iz + seed
    );

    const c = this.hash(
      ix, iy + 1, iz + seed
    );

    const d = this.hash(
      ix + 1, iy + 1, iz + seed
    );

    const e = this.hash(
      ix, iy, iz + 1 + seed
    );

    const f = this.hash(
      ix + 1, iy, iz + 1 + seed
    );

    const g = this.hash(
      ix, iy + 1, iz + 1 + seed
    );

    const h = this.hash(
      ix + 1, iy + 1, iz + 1 + seed
    );

    const front = this.mix(

      this.mix(a, b, fx),

      this.mix(c, d, fx),

      fy

    );

    const back = this.mix(

      this.mix(e, f, fx),

      this.mix(g, h, fx),

      fy

    );

    return this.mix(
      front,
      back,
      fz
    );

  }


  // ==========================================================
  // FRACTAL IMAGE DETAIL
  // ==========================================================

  fbm(x, y, z, seed) {

    let value = 0;

    let amp = 0.55;

    let freq = 1;

    let total = 0;

    for (let i = 0; i < 4; i++) {

      value += this.noise3(

        x * freq,
        y * freq,
        z * 0.7,

        seed + i * 31

      ) * amp;

      total += amp;

      amp *= 0.48;

      freq *= 2.06;

    }

    return value / total;

  }


  // ==========================================================
  // GENERATE AN IMAGINARY PHOTOGRAPHIC FRAME
  // ==========================================================

  sourceField(x, y, t, seed) {

    const s = PRINT_SETTINGS;

    const evolution = t * s.morphSpeed;

    /*
      Camera moves through an expanding
      field of imaginary photographic material.

      Larger zoom = smaller visible fragment.
    */

    const magnification = s.zoom * this.mix(

      0.65,

      1.75,

      this.noise3(
        4.1,
        8.3,
        t * 0.035,
        seed
      )

    );

    let u = x * 5 / magnification;

    let v = y * 5 / magnification;

    u += t * s.driftSpeed;

    v += t * s.driftSpeed * 0.47;


    // Irregular camera drift

    u += this.noise3(

      2.1,
      4.8,
      t * 0.042,

      seed + 8

    ) * 2.4;

    v += this.noise3(

      8.3,
      1.4,
      t * 0.037,

      seed + 15

    ) * 2.4;


    // Slow, asymmetric image rotation

    const angle = this.mix(

      -0.85,

      0.85,

      this.noise3(
        6.1,
        3.2,
        t * 0.021,
        seed + 23
      )

    );

    const cs = Math.cos(angle);
    const sn = Math.sin(angle);

    const rx = u * cs - v * sn;

    const ry = u * sn + v * cs;

    u = rx;
    v = ry;


    // ========================================================
    // DEFORM THE UNDERLYING IMAGE
    // ========================================================

    const warpX = this.noise3(

      u * 1.3,
      v * 1.1,
      evolution * 0.72,

      seed + 71

    );

    const warpY = this.noise3(

      u * 1.1,
      v * 1.4,
      evolution * 0.66,

      seed + 91

    );

    u += (warpX - 0.5) * 3.7;

    v += (warpY - 0.5) * 3.3;


    // ========================================================
    // MULTIPLE INDEPENDENT IMAGE STRUCTURES
    // ========================================================

    // Broad photographic masses

    const mass = this.fbm(

      u * 1.5,

      v * 1.5,

      evolution,

      seed + 101

    );


    // Oblique shadow structures

    const shadow = this.fbm(

      u * 0.75 + v * 0.6 + 9,

      v * 2.7,

      evolution * 0.63,

      seed + 163

    );


    // An independently moving second exposure

    const exposure = this.fbm(

      u * 2.1 - t * 0.018,

      v * 0.91 + t * 0.024,

      evolution * 0.44,

      seed + 211

    );


    // Dense, irregular edges

    const edge = this.noise3(

      u * 4.6,

      v * 2.8,

      evolution * 0.8,

      seed + 315

    );


    // Very soft internal tonal details

    const detail = this.noise3(

      u * 8.3,

      v * 7.1,

      evolution * 1.13,

      seed + 401

    );


    // Composition changes independently of movement

    const balance = this.noise3(

      0.4,
      1.2,

      t * 0.046,

      seed + 507

    );

    let value =

      mass * (0.42 + balance * 0.17) +

      shadow * (0.26 - balance * 0.12) +

      exposure * 0.19 +

      edge * 0.09 +

      detail * 0.04;


    // Gradually changing local exposure

    value += (

      this.noise3(

        3.2,
        5.1,
        t * 0.027,

        seed + 615

      ) - 0.5

    ) * 0.22;


    // Deep photographic contrast

    value =

      (value - 0.49) *

      s.contrast + 0.5;


    return this.clamp(value);

  }


  // ==========================================================
  // HALFTONE PRINTING SCREEN
  // ==========================================================

  screen(x, y, tone, angle, spacing) {

    const cs = Math.cos(angle);
    const sn = Math.sin(angle);

    const rx =

      (x * cs - y * sn) / spacing;

    const ry =

      (x * sn + y * cs) / spacing;

    const dx = this.fract(rx) - 0.5;

    const dy = this.fract(ry) - 0.5;

    const distance = Math.sqrt(

      dx * dx + dy * dy

    );

    const radius = Math.sqrt(

      1 - this.clamp(tone)

    ) * 0.73;

    return this.clamp(

      (distance - radius) * 12 + 0.5

    );

  }


  // ==========================================================
  // GENERATIVE IMAGE SYNTHESIS
  // ==========================================================

  buildField(t) {

    const s = PRINT_SETTINGS;

    const period = Math.max(

      1,

      s.regenerationSeconds

    );

    const epoch = Math.floor(t / period);

    const age = t - epoch * period;

    const seedA = this.seed + epoch * 173.91;

    const seedB = this.seed + (epoch + 1) * 173.91;

    const dissolve = this.smooth(

      (age - (period - s.dissolveSeconds)) /

      Math.max(1, s.dissolveSeconds)

    );

    const fw = this.fieldW;
    const fh = this.fieldH;

    for (let y = 0; y < fh; y++) {

      for (let x = 0; x < fw; x++) {

        const nx = x / (fw - 1) - 0.5;

        const ny = y / (fh - 1) - 0.5;

        const a = this.sourceField(

          nx,

          ny,

          t,

          seedA

        );

        let value = a;

        /*
          New structures emerge from existing
          ones rather than replacing them
          through a hard cut.
        */

        if (dissolve > 0) {

          const b = this.sourceField(

            nx,

            ny,

            t,

            seedB

          );

          value = this.mix(

            a,

            b,

            dissolve

          );

        }

        this.fieldData[y * fw + x] = value;

      }

    }

  }


  // ==========================================================
  // INTERPOLATE THE GENERATED IMAGE
  // ==========================================================

  sample(x, y) {

    const sx = this.clamp(

      x / Math.max(1, this.w - 1)

    ) * (this.fieldW - 1);

    const sy = this.clamp(

      y / Math.max(1, this.h - 1)

    ) * (this.fieldH - 1);

    const ix = Math.floor(sx);
    const iy = Math.floor(sy);

    const jx = Math.min(
      ix + 1,
      this.fieldW - 1
    );

    const jy = Math.min(
      iy + 1,
      this.fieldH - 1
    );

    const tx = sx - ix;
    const ty = sy - iy;

    const fw = this.fieldW;

    return this.mix(

      this.mix(

        this.fieldData[iy * fw + ix],

        this.fieldData[iy * fw + jx],

        tx

      ),

      this.mix(

        this.fieldData[jy * fw + ix],

        this.fieldData[jy * fw + jx],

        tx

      ),

      ty

    );

  }


  // ==========================================================
  // DRAW
  // ==========================================================

  draw() {

    if (!this.imageData || document.hidden) {

      return;

    }

    const s = PRINT_SETTINGS;

    const now = performance.now();

    if (
      this.reducedMotion &&
      this.hasFrame
    ) {

      return;

    }

    if (

      now - this.last < 1000 / s.fps

    ) {

      return;

    }

    this.last = now;

    const t = this.reducedMotion

      ? 0

      : (now - this.startTime) / 1000;

    const frame = Math.floor(t * s.fps);

    const w = this.w;
    const h = this.h;

    const data = this.imageData.data;


    // Generate fresh underlying imagery

    this.buildField(t);


    // ========================================================
    // CONTINUOUSLY EVOLVING PRINT TREATMENTS
    // ========================================================

    /*
      These are not separate visual modes.

      Each treatment has an independent,
      continuously changing weighting.

      Several processes can exist
      within the same frame.
    */

    let halftoneWeight = Math.pow(

      this.noise3(

        2.1,
        6.7,
        t * 0.062,

        this.seed + 41

      ),

      1.6

    );

    let thresholdWeight = Math.pow(

      this.noise3(

        9.4,
        2.6,
        t * 0.047,

        this.seed + 82

      ),

      1.6

    );

    let photographicWeight = Math.pow(

      this.noise3(

        5.3,
        8.9,
        t * 0.037,

        this.seed + 123

      ),

      1.4

    ) + 0.06;

    const total =

      halftoneWeight +

      thresholdWeight +

      photographicWeight;

    halftoneWeight /= total;

    thresholdWeight /= total;

    photographicWeight /= total;


    // Halftone scale also continuously changes

    const dotSpacing = s.dotSize * this.mix(

      0.8,

      1.7,

      this.noise3(

        4.2,
        8.1,
        t * 0.032,

        this.seed + 153

      )

    );


    // Gradually changing print registration

    const registration = s.registration * this.mix(

      0.35,

      1.7,

      this.noise3(

        6.2,
        3.1,
        t * 0.041,

        this.seed + 228

      )

    );


    // Variable photographic exposure

    const exposure = this.mix(

      -0.11,

      0.11,

      this.noise3(

        1.7,
        2.8,
        t * 0.053,

        this.seed + 315

      )

    );


    // Threshold changes independently

    const threshold = this.mix(

      0.36,

      0.62,

      this.noise3(

        2.9,
        3.7,
        t * 0.038,

        this.seed + 411

      )

    );


    // Colour drifts between warm paper
    // and cold photographic emulsion

    const temperature = this.noise3(

      3.4,
      8.7,
      t * 0.022,

      this.seed + 510

    ) - 0.5;


    // ========================================================
    // PIXEL PROCESSING
    // ========================================================

    for (let y = 0; y < h; y++) {

      const scanSignal = this.noise3(

        2.4,

        y * 0.047,

        t * 0.41,

        this.seed + 621

      );

      let shift = 0;

      if (scanSignal > 0.68) {

        shift =

          (scanSignal - 0.68) *

          65 *

          s.scanDamage;

      }

      for (let x = 0; x < w; x++) {

        const index = y * w + x;

        const i = index * 4;


        // ====================================================
        // PHOTOGRAPHIC SOURCE
        // ====================================================

        let value = this.sample(

          x + shift,

          y

        );


        // ====================================================
        // LOSSY DIGITAL COMPRESSION
        // ====================================================

        const block = s.blockSize;

        const bx = Math.floor(x / block) * block;

        const by = Math.floor(y / block) * block;

        const blockSignal = this.noise3(

          bx * 0.018,

          by * 0.018,

          t * 0.073,

          this.seed + 712

        );

        const compressionAmount =

          s.compression *

          this.smooth(

            (blockSignal - 0.35) / 0.45

          );

        if (compressionAmount > 0.01) {

          const blockValue = this.sample(

            bx + block * 0.5,

            by + block * 0.5

          );

          // Quantised tonal values

          const quantised =

            Math.round(blockValue * 11) / 11;

          value = this.mix(

            value,

            quantised,

            compressionAmount

          );

        }


        // ====================================================
        // GRAIN / PHYSICAL IMAGE SURFACE
        // ====================================================

        const grain = this.grainData[index];

        const movingIndex = (

          index + frame * 997

        ) % this.grainData.length;

        const movingGrain = this.grainData[

          movingIndex

        ];

        const noise =

          grain * 0.82 +

          movingGrain * 0.18;

        value += exposure;

        value = this.clamp(

          value + noise * s.grain

        );


        // ====================================================
        // CRUSHED BLACKS / BLOWN HIGHLIGHTS
        // ====================================================

        value = this.clamp(

          (value - s.blackCrush) /

          Math.max(

            0.01,

            1 - s.blackCrush - s.whiteCrush

          )

        );


        // ====================================================
        // PRINT PROCESS A
        // PHOTOGRAPHIC EMULSION
        // ====================================================

        const photo = Math.pow(

          value,

          0.84

        ) * 246;


        // ====================================================
        // PRINT PROCESS B
        // DEGRADED PHOTOCOPY
        // ====================================================

        const xerox = this.clamp(

          (

            value +

            noise * 0.41 -

            threshold

          ) * 18 + 0.5

        ) * 248;


        // ====================================================
        // PRINT PROCESS C
        // MISREGISTERED HALFTONE
        // ====================================================

        const blackScreen = this.screen(

          x,
          y,

          value,

          0.53,

          dotSpacing

        );

        let redScreen = blackScreen;

        let greenScreen = blackScreen;

        let blueScreen = blackScreen;

        if (s.colour) {

          redScreen = this.screen(

            x + registration,

            y,

            value,

            0.29,

            dotSpacing

          );

          greenScreen = this.screen(

            x,

            y + registration,

            value,

            1.17,

            dotSpacing

          );

          blueScreen = this.screen(

            x - registration,

            y,

            value,

            0.81,

            dotSpacing

          );

        }

        const density =

          0.65 + value * 0.35;

        const colour = s.colour

          ? s.colourStrength

          : 0;

        const printR = this.mix(

          blackScreen,

          redScreen,

          colour

        ) * 244 * density;

        const printG = this.mix(

          blackScreen,

          greenScreen,

          colour

        ) * 242 * density;

        const printB = this.mix(

          blackScreen,

          blueScreen,

          colour

        ) * 240 * density;


        // ====================================================
        // MERGE PRINTING PROCESSES
        // ====================================================

        /*
          The treatments vary spatially as
          well as temporally.

          Different parts of the image can
          resemble different printing processes.
        */

        const localPrint = this.clamp(

          value * 0.6 + 0.3

        );

        let hw = halftoneWeight * localPrint;

        let tw = thresholdWeight *

          (1.1 - value * 0.3);

        let pw = photographicWeight;

        const weightSum = hw + tw + pw;

        hw /= weightSum;
        tw /= weightSum;
        pw /= weightSum;

        let r =

          photo * pw +

          xerox * tw +

          printR * hw;

        let g =

          photo * pw +

          xerox * tw +

          printG * hw;

        let b =

          photo * pw +

          xerox * tw +

          printB * hw;


        // ====================================================
        // REINTRODUCE PHYSICAL IMPERFECTIONS
        // ====================================================

        const fibre = grain * 23;

        const scan =

          Math.sin(y * 2.91) *

          s.scanDamage * 18;

        const dirt = fibre + scan;

        r += dirt;
        g += dirt;
        b += dirt;


        // Restrained colour contamination

        if (s.colour) {

          r += temperature * 18;

          g += temperature * 5;

          b -= temperature * 20;

        }


        // Stronger contrast following reproduction

        r = (r - 128) * 1.16 + 128;

        g = (g - 128) * 1.16 + 128;

        b = (b - 128) * 1.16 + 128;
        
        
// ====================================================
// REPHOTOGRAPHED SCREEN
// RGB SUBPIXELS / SENSOR GRAIN / MOIRÉ
// ====================================================

if (s.screenTexture) {

  // --------------------------------------------------
  // TONAL SENSITIVITY
  // Colour is strongest in the midtones rather
  // than being uniformly scattered across the image.
  // --------------------------------------------------

  const luminance = this.clamp(

    (r * 0.299 +
     g * 0.587 +
     b * 0.114) / 255

  );

  const tonalResponse =

    0.18 +
    0.82 * Math.sin(luminance * Math.PI);


  // --------------------------------------------------
  // PHYSICAL RGB SUBPIXEL STRUCTURE
  // --------------------------------------------------

  const screenX =

    x / Math.max(0.1, s.subpixelSize);

  const subpixel =

    Math.floor(screenX) % 3;

  const strength =

    s.subpixelStrength *
    tonalResponse;

  const redMask =

    subpixel === 0 ? 1 : 1 - strength;

  const greenMask =

    subpixel === 1 ? 1 : 1 - strength;

  const blueMask =

    subpixel === 2 ? 1 : 1 - strength;

  r *= redMask;
  g *= greenMask;
  b *= blueMask;


  // --------------------------------------------------
  // CHROMATIC SENSOR GRAIN
  // Independent grain in each colour channel
  // --------------------------------------------------

  const grainR = this.grainData[

    (index + 173) %
    this.grainData.length

  ];

  const grainG = this.grainData[

    (index + 719) %
    this.grainData.length

  ];

  const grainB = this.grainData[

    (index + 1241) %
    this.grainData.length

  ];

  const colourNoise =

    s.chromaticGrain *
    tonalResponse *
    135;

  r += grainR * colourNoise;
  g += grainG * colourNoise;
  b += grainB * colourNoise;


  // --------------------------------------------------
  // CHROMATIC ABERRATION
  // Slight separation around image contours
  // --------------------------------------------------

  const displacement =

    s.chromaticAberration *

    (2.5 + Math.sin(t * 0.08));

  const leftSample = this.sample(

    x - displacement,

    y

  );

  const rightSample = this.sample(

    x + displacement,

    y

  );

  const colourEdge =

    (leftSample - rightSample) * 170;

  r += colourEdge;
  b -= colourEdge;

  g += colourEdge * 0.12;


  // --------------------------------------------------
  // MOIRÉ INTERFERENCE
  // Slowly changing relationship between
  // imaginary camera and screen pixel grids
  // --------------------------------------------------

  const angle =

    0.13 + Math.sin(t * 0.019) * 0.09;

  const mx =

    x * Math.cos(angle) -
    y * Math.sin(angle);

  const my =

    x * Math.sin(angle) +
    y * Math.cos(angle);

  const moireA = Math.sin(

    mx * s.moireScale +
    my * 0.12 +
    t * 0.11

  );

  const moireB = Math.sin(

    my * s.moireScale * 0.91 -
    mx * 0.08

  );

  const interference =

    moireA * moireB *
    s.moireStrength *
    tonalResponse *
    65;

  r += interference * 1.1;
  g += interference * 0.25;
  b -= interference * 0.85;


  // --------------------------------------------------
  // SCREEN SCANLINES
  // --------------------------------------------------

  const scanline =

    1 - s.screenScanlines *

    (0.5 + 0.5 * Math.sin(y * Math.PI));

  r *= scanline;
  g *= scanline;
  b *= scanline;


  // --------------------------------------------------
  // IMPERFECT PIXEL ILLUMINATION
  // --------------------------------------------------

  const pixelDamage =

    1 + grain *
    s.pixelImperfection;

  r *= pixelDamage;
  g *= pixelDamage;
  b *= pixelDamage;

}



        data[i] = this.clamp(r, 0, 255);

        data[i + 1] = this.clamp(g, 0, 255);

        data[i + 2] = this.clamp(b, 0, 255);

        data[i + 3] = 255;

      }

    }


    // ========================================================
    // IMAGE PERSISTENCE
    // ========================================================

    /*
      A small amount of the previous frame
      survives into the next generation.

      Resembles photographic drag or
      imperfect frame reconstruction.
    */

    this.bctx.putImageData(

      this.imageData,

      0,

      0

    );

    this.ctx.imageSmoothingEnabled = true;

    this.ctx.globalAlpha = this.hasFrame

      ? 1 - this.clamp(s.persistence, 0, 0.9)

      : 1;

    this.ctx.drawImage(

      this.buffer,

      0,

      0

    );

    this.ctx.globalAlpha = 1;

    this.hasFrame = true;

  }

}
