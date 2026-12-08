/*
  MISSUSE — REVISED SKETCH C
  Built from the original p5 composition: same source essay, video,
  word mutation, photographic print quality and directional transitions.
  The editable visual settings are grouped immediately below.
*/

const TYPE_FONT = "Special Elite";
const PAPER_COLOUR = [254, 254, 254];
const INK_COLOUR = [25, 25, 25];

// ================================================================
// EDIT READING / LAYOUT HERE
// ================================================================

const ARTICLE = {
  
  // ARTWORK POSITION AND DIMENSIONS

artworkWidth: 1.0,

artworkOffsetX: 30,

artworkOffsetY: -30,
  
  textSize: 18,
  lineHeight: 30,
  paragraphGap: 13,
  columnMax: 960,

  targetWords: 125,
  maxWords: 175,

  videoFraction: 0.3,
  videoMax: 184,
  videoPosition: "top",

  edgeMargin: 37,

  scanStrength: 1,
  typeBleed: 0.75,

  transitionSpeed: 0.082,

  hoverRadius: 46,

  wordActivationFrames: 14,
  wordChangeFrames: 42,

  cursorInk: true,

  // --------------------------------------------------------------
  // PHRASE DISAPPEARANCE / RECOVERY
  // --------------------------------------------------------------

  hiddenPhraseMin: 4,
  hiddenPhraseMax: 10,

  visiblePhraseMin: 6,
  visiblePhraseMax: 14,

  hiddenInk: 0.025,

  revealRadius: 110,

  // --------------------------------------------------------------
  // SLOW / UNEVEN RECOVERY AND DECAY
  // --------------------------------------------------------------

  revealSpeedMin: 0.02,
  revealSpeedMax: 0.1,

  revealFadeMin: 0.002,
  revealFadeMax: 0.007,

  revealStaggerMax: 34,

  revealHoldFrames: 84,

  // --------------------------------------------------------------
  // AUTONOMOUS DECAY
  // --------------------------------------------------------------

  decayMaxVisibility: 0.24,

  decayRetargetMin: 90,
  decayRetargetMax: 280,

  decayLerpMin: 0.004,
  decayLerpMax: 0.014,

  // --------------------------------------------------------------
  // AUTOMATIC MUTATION
  // --------------------------------------------------------------

  autoMutationChance: 0.34,

  autoMutationMinFrames: 120,
  autoMutationMaxFrames: 520,

  autoMutationHoldMin: 80,
  autoMutationHoldMax: 190,

  autoResume: true
};

// ================================================================
// GLOBAL NAVIGATION STATE
// ================================================================

let scrollCooldown = 0;

let transitioning = false;

let transitionDirection = 1;

let transitionAxis = "y";

let transitionProgress = 0;

let nextParagraph = 0;


// ================================================================
// REGISTER SKETCH
// ================================================================

SketchManager.register("videoText", {

  paragraphs: [],

  currentParagraph: 0,

  video: null,

  paperLayer: null,

  localScroll: 0,

  maxScroll: 0,

  touchStartY: null,

  touchStartX: null,

  hotWord: null,

  wordCursorPhase: 0,


  // ==============================================================
  // INIT
  // ==============================================================

  init() {

    textFont(TYPE_FONT);

    textSize(
      ARTICLE.textSize
    );

    textLeading(
      ARTICLE.lineHeight
    );


    this.paragraphs =
      preparePassages(
        rawText
      ).map(
        (passage, i) =>
          makeParagraph(
            passage.text,
            passage.parts,
            i
          )
      );


    const saved =
      ARTICLE.autoResume
        ? Number(
            readMissusePosition()
          )
        : 0;


    this.currentParagraph =
      Number.isFinite(saved)
        ? constrain(
            Math.round(saved),
            0,
            Math.max(
              0,
              this.paragraphs.length - 1
            )
          )
        : 0;


    this.localScroll = 0;

    this.hotWord = null;


    transitioning = false;

    transitionProgress = 0;

    scrollCooldown = 0;


    this.buildPaperLayer();

    this.print = new MovingPrint();

    const l = this.layout();

    this.print.resize(l.columnW, l.videoH);

  },



  // ==============================================================
  // RESIZE
  // ==============================================================

onResize() {

  this.buildPaperLayer();

  this.localScroll = 0;

  const l = this.layout();

  if (this.print) {
    this.print.resize(l.columnW, l.videoH);
  }

},


  // ==============================================================
  // PAPER LAYER
  // ==============================================================

  buildPaperLayer() {

    if (this.paperLayer) {

      this.paperLayer.remove();

    }


    const g =
      this.paperLayer =
        createGraphics(
          width,
          height
        );


    g.pixelDensity(
      1
    );


    g.background(
      ...PAPER_COLOUR
    );


    const k =
      ARTICLE.scanStrength;


    g.noStroke();


    // ------------------------------------------------------------
    // PAPER DUST
    // ------------------------------------------------------------

    for (
      let i = 0;
      i <
      Math.min(
        4500,
        width *
          height *
          0.0016 *
          k
      );
      i++
    ) {

      const v =
        random(
          100,
          225
        );


      g.fill(
        v,
        v,
        v,
        random(
          3,
          21
        )
      );


      g.rect(
        random(width),
        random(height),

        random(
          0.4,
          2.1
        ),

        random(
          0.4,
          1.8
        )
      );

    }


    // ------------------------------------------------------------
    // HORIZONTAL COPY MACHINE SCARS
    // ------------------------------------------------------------

    for (
      let i = 0;
      i <
      23 * k;
      i++
    ) {

      const y =
        random(height);


      const thick =
        random(
          0.3,
          2.6
        );


      g.fill(
        random(
          80,
          175
        ),

        random(
          8,
          27
        )
      );


      g.rect(
        random(
          -25,
          width * 0.1
        ),

        y,

        width *
          random(
            0.48,
            1.02
          ),

        thick
      );

    }


    // ------------------------------------------------------------
    // VERTICAL SCANNER DIRT
    // ------------------------------------------------------------

    for (
      let i = 0;
      i <
      10 * k;
      i++
    ) {

      let x =
        random(width);


      let hh =
        random(
          30,
          height * 0.38
        );


      g.fill(
        random(
          80,
          160
        ),

        random(
          3,
          13
        )
      );


      g.rect(
        x,

        random(height),

        random(
          0.5,
          2.3
        ),

        hh
      );

    }


    // ------------------------------------------------------------
    // UNEVEN PAPER EDGES
    // ------------------------------------------------------------

    for (
      let i = 0;
      i <
      12 * k;
      i++
    ) {

      let x =
        random(
          0,
          1
        ) < 0.5

          ? random(
              0,
              15
            )

          : width -
            random(
              0,
              15
            );


      g.fill(
        45,

        random(
          2,
          10
        )
      );


      g.rect(
        x,

        random(height),

        random(
          1,
          8
        ),

        random(
          13,
          140
        )
      );

    }


    g.stroke(
      0,
      12
    );


    g.noFill();


    g.rect(
      5,
      5,

      width - 10,

      height - 10
    );

  },


  // ==============================================================
  // LAYOUT
  // ==============================================================

  layout() {

    const mobile =
      width < 620;


    const margin =
      mobile

        ? 21

        : Math.max(
            37,

            (
              width -
              ARTICLE.columnMax
            ) / 2
          );


    const columnW =
      width -
      2 * margin;


    const videoH =
      Math.min(

        ARTICLE.videoMax,

        Math.max(
          82,

          height *
            ARTICLE.videoFraction
        )

      );


    const videoTop =
      ARTICLE.videoPosition ===
      "top";


    const top =
      mobile
        ? 58
        : 62;


    const bottom =
      height -
      (
        mobile
          ? 67
          : 72
      );


    const gap =
      mobile
        ? 20
        : 27;


    const videoY =
      videoTop

        ? top

        : bottom -
          videoH;


    const textTop =
      videoTop

        ? top +
          videoH +
          gap

        : top;


    const textBottom =
      videoTop

        ? bottom

        : videoY -
          gap;


    return {

      margin,

      columnW,

      videoH,

      videoTop,

      videoY,

      textTop,

      textBottom,

      top,

      bottom,

      textSize:
        mobile
          ? 16
          : ARTICLE.textSize,

      lineHeight:
        mobile
          ? 27
          : ARTICLE.lineHeight

    };

  },


  // ==============================================================
  // DRAW
  // ==============================================================

  draw() {

    image(
      this.paperLayer,

      0,
      0,

      width,
      height
    );


    if (
      scrollCooldown >
      0
    ) {

      scrollCooldown--;

    }
    



    this.hotWord =
      null;


    this.wordCursorPhase +=
      0.13;


    const l =
      this.layout();


// ------------------------------------------------------------
// GENERATIVE PRINT TEXTURE
// ------------------------------------------------------------


// ------------------------------------------------------------
// GENERATIVE PRINT TEXTURE
// INDEPENDENT ASYMMETRICAL POSITIONING
// ------------------------------------------------------------

if (this.print) {

  const artW =
    l.columnW * ARTICLE.artworkWidth;

  const artH =
    l.videoH;

  const artX =
    l.margin + ARTICLE.artworkOffsetX;

  const artY =
    l.videoY + ARTICLE.artworkOffsetY;

  this.print.resize(artW, artH);

  this.print.draw();

  push();

  drawingContext.save();

  drawingContext.beginPath();

  drawingContext.rect(
    artX,
    artY,
    artW,
    artH
  );

  drawingContext.clip();

  drawingContext.drawImage(
    this.print.canvas,
    artX,
    artY,
    artW,
    artH
  );

  drawingContext.restore();

  noStroke();

  fill(255, 12);

  rect(
    artX,
    artY,
    artW,
    artH
  );

  pop();

}



    // ------------------------------------------------------------
    // READING / TRANSITION
    // ------------------------------------------------------------

    if (
      !transitioning
    ) {

      this.drawReadingArea(

        this.currentParagraph,

        l,

        0,

        0,

        true

      );

    }

    else {

      transitionProgress =
        Math.min(

          1,

          transitionProgress +
            ARTICLE.transitionSpeed

        );


      const t =
        transitionProgress *
        transitionProgress *
        (
          3 -
          2 *
          transitionProgress
        );


      const travel =
        transitionAxis ===
        "x"

          ? width

          : height *
            0.66;


      const dx =
        transitionAxis ===
        "x"

          ? travel

          : 0;


      const dy =
        transitionAxis ===
        "y"

          ? travel

          : 0;


      this.drawReadingArea(

        this.currentParagraph,

        l,

        -transitionDirection *
          dx *
          t,

        -transitionDirection *
          dy *
          t,

        false

      );


      this.drawReadingArea(

        nextParagraph,

        l,

        transitionDirection *
          dx *
          (
            1 -
            t
          ),

        transitionDirection *
          dy *
          (
            1 -
            t
          ),

        false

      );


      if (
        transitionProgress >=
        1
      ) {

        this.currentParagraph =
          nextParagraph;


        this.localScroll =
          0;


        transitioning =
          false;


        transitionProgress =
          0;


        if (
          ARTICLE.autoResume
        ) {

          saveMissusePosition(this.currentParagraph);

        }

      }

    }


    // ------------------------------------------------------------
    // CURSOR
    // ------------------------------------------------------------

    cursor(

      this.hotWord &&
      !transitioning

        ? TEXT

        : ARROW

    );


    // ------------------------------------------------------------
    // FOOTER
    // ------------------------------------------------------------

    noStroke();


    fill(
      47
    );


    textFont(
      TYPE_FONT
    );


    textSize(
      11
    );


    textAlign(
      LEFT,
      BASELINE
    );


    text(
      "MISSUSE",

      l.margin,

      height -
        27
    );


    textAlign(
      CENTER,
      BASELINE
    );


    text(
      `${this.currentParagraph + 1} / ${this.paragraphs.length}`,

      width / 2,

      height -
        27
    );


    textAlign(
      RIGHT,
      BASELINE
    );


    text(
      "←   →   ↑   ↓",

      width -
        l.margin,

      height -
        27
    );


    textAlign(
      LEFT,
      BASELINE
    );

  },


  // ==============================================================
  // DRAW READING AREA
  // ==============================================================

  drawReadingArea(
    index,
    l,
    dx,
    dy,
    allowInteraction
  ) {

    const p =
      this.paragraphs[
        index
      ];


    if (!p) {

      return;

    }


    const availableH =
      l.textBottom -
      l.textTop;


    const fontSize =
      l.textSize;


    textFont(
      TYPE_FONT
    );


    textSize(
      fontSize
    );


    const wrapped =
      layoutWords(

        p,

        l.margin,

        l.columnW,

        l.lineHeight,

        ARTICLE.paragraphGap

      );


    const contentHeight =
      wrapped.height;


    if (
      allowInteraction
    ) {

      this.maxScroll =
        Math.max(

          0,

          contentHeight -
            availableH +
            8

        );


      this.localScroll =
        constrain(

          this.localScroll,

          0,

          this.maxScroll

        );

    }


    const scroll =
      allowInteraction

        ? this.localScroll

        : 0;


    // ============================================================
    // REVEAL GROUPS
    // ============================================================

    const activeRevealGroups =
      new Set();


    if (
      allowInteraction
    ) {

      for (
        const slot
        of wrapped.slots
      ) {

        const word =
          slot.word;


        if (
          word.hiddenGroup <
          0
        ) {

          continue;

        }


        const x =
          slot.x +
          dx;


        const y =
          l.textTop +
          fontSize +
          slot.y +
          dy -
          scroll;


        const cx =
          x +
          slot.width *
          0.5;


        const cy =
          y -
          fontSize *
          0.35;


        if (
          dist(
            mouseX,
            mouseY,
            cx,
            cy
          ) <
          ARTICLE.revealRadius
        ) {

          activeRevealGroups.add(
            word.hiddenGroup
          );

        }

      }

    }


    drawingContext.save();


    drawingContext.beginPath();


    drawingContext.rect(
      l.margin -
        3,

      l.textTop,

      l.columnW +
        6,

      availableH
    );


    drawingContext.clip();


    // ============================================================
    // EACH WORD
    // ============================================================

    for (
      const slot
      of wrapped.slots
    ) {

      const x =
        slot.x +
        dx;


      const y =
        l.textTop +
        fontSize +
        slot.y +
        dy -
        scroll;


      if (
        y <
          l.textTop -
          50 ||

        y >
          l.textBottom +
          50
      ) {

        continue;

      }


      const word =
        slot.word;


      const eligible =
        word.guesses.length >
        1;


      // ==========================================================
      // RANDOM DECAY / PHRASE REVEAL
      // ==========================================================

      if (
        allowInteraction &&
        word.hiddenGroup >=
        0
      ) {

        const groupActive =
          activeRevealGroups.has(
            word.hiddenGroup
          );


        // --------------------------------------------------------
        // Autonomous opacity movement
        // --------------------------------------------------------

        word.decayRetargetTimer--;


        if (
          word.decayRetargetTimer <=
          0
        ) {

          word.decayTarget =
            random() <
            0.72

              ? random(
                  0,
                  0.055
                )

              : random(
                  0.07,
                  ARTICLE.decayMaxVisibility
                );


          word.decayRetargetTimer =
            floor(

              random(

                ARTICLE.decayRetargetMin,

                ARTICLE.decayRetargetMax

              )

            );

        }


        word.decayAmount =
          lerp(

            word.decayAmount,

            word.decayTarget,

            word.decayLerpSpeed

          );


        // --------------------------------------------------------
        // Cursor brings hidden phrase back
        // --------------------------------------------------------

        if (
          groupActive
        ) {

          if (
            word.revealDelay >
            0
          ) {

            word.revealDelay--;

          }

          else {

            word.revealAmount =
              Math.min(

                1,

                word.revealAmount +
                  word.revealSpeed

              );

          }


          word.revealHold =
            ARTICLE.revealHoldFrames +
            word.revealHoldOffset;

        }

        else if (
          word.revealHold >
          0
        ) {

          word.revealHold--;

        }

        else {

          word.revealAmount =
            Math.max(

              0,

              word.revealAmount -
                word.revealFadeSpeed

            );


          if (
            word.revealAmount <=
              0.01 &&

            word.revealDelay <=
              0
          ) {

            word.revealDelay =
              floor(

                random(

                  0,

                  ARTICLE.revealStaggerMax

                )

              );

          }

        }

      }


      const baseAlpha =
        word.hiddenGroup >=
        0

          ? 246 *
            constrain(

              ARTICLE.hiddenInk +
                word.decayAmount,

              0,

              ARTICLE.decayMaxVisibility

            )

          : 246;


      const inkAlpha =
        lerp(

          baseAlpha,

          246,

          word.revealAmount

        );


      // ==========================================================
      // DIRECT HOVER
      // ==========================================================

      const hovering =
        allowInteraction &&
        eligible &&

        mouseX >=
          x -
          3 &&

        mouseX <=
          x +
          slot.width +
          3 &&

        mouseY >=
          y -
          fontSize *
          0.95 &&

        mouseY <=
          y +
          fontSize *
          0.25;


      if (
        allowInteraction
      ) {

        // ========================================================
        // AUTOMATIC MUTATION
        // ========================================================

        if (
          eligible &&
          word.autoMutates &&
          !hovering
        ) {

          word.autoMutationTimer--;


          if (
            word.autoMutationTimer <=
            0
          ) {

            if (
              word.displayWord ===
              word.target
            ) {

              const alternatives =
                word.guesses.filter(

                  v =>
                    v !==
                    word.target

                );


              if (
                alternatives.length
              ) {

                word.displayWord =
                  random(
                    alternatives
                  );

              }


              word.autoMutationTimer =
                floor(

                  random(

                    ARTICLE.autoMutationHoldMin,

                    ARTICLE.autoMutationHoldMax

                  )

                );

            }

            else {

              word.displayWord =
                word.target;


              word.autoMutationTimer =
                floor(

                  random(

                    ARTICLE.autoMutationMinFrames,

                    ARTICLE.autoMutationMaxFrames

                  )

                );

            }

          }

        }


        // ========================================================
        // HOVER MUTATION
        // ========================================================

        if (
          hovering
        ) {

          this.hotWord = {

            x,

            y,

            width:
              slot.width,

            word

          };


          word.hoverFrames++;


          word.releaseFrames =
            0;


          if (
            word.hoverFrames >=
            ARTICLE.wordActivationFrames
          ) {

            word.randomChangeTimer--;


            if (
              word.randomChangeTimer <=
              0
            ) {

              const alternatives =
                word.guesses.filter(

                  v =>
                    v !==
                    word.displayWord

                );


              if (
                alternatives.length
              ) {

                word.displayWord =
                  random(
                    alternatives
                  );

              }


              word.randomChangeTimer =
                ARTICLE.wordChangeFrames;

            }

          }

        }

        else {

          word.hoverFrames =
            0;


          word.releaseFrames++;


          if (
            !word.autoMutates &&
            word.releaseFrames >
              30
          ) {

            word.displayWord =
              word.target;

          }

        }

      }


      // ==========================================================
      // FAINT ORIGINAL UNDER MUTATION
      // ==========================================================

      if (
        eligible &&
        word.displayWord !==
          word.target
      ) {

        push();


        fill(

          80,

          Math.min(
            72,
            inkAlpha *
              0.23
          )

        );


        noStroke();


        text(
          word.target,

          x +
            0.65,

          y +
            0.65
        );


        pop();

      }


      // ==========================================================
      // DRAW ACTIVE WORD
      // ==========================================================

      drawBleedingTypeWord(

        word.displayWord,

        x +
          word.jitterX,

        y +
          word.jitterY,

        inkAlpha,

        word.slotTilt

      );


      // ==========================================================
      // TYPEWRITER CURSOR
      // ==========================================================

      if (
        hovering &&
        ARTICLE.cursorInk
      ) {

        const pulse =
          0.55 +
          0.45 *
          Math.sin(
            this.wordCursorPhase
          );


        push();


        noStroke();


        fill(
          12,
          12,
          12,

          70 +
          80 *
          pulse
        );


        rect(
          x,

          y +
            fontSize *
            0.22,

          Math.max(
            8,
            slot.width
          ),

          1.1
        );


        if (
          word.hoverFrames >=
          ARTICLE.wordActivationFrames
        ) {

          const cursorX =
            x +
            Math.min(

              slot.width,

              textWidth(
                word.displayWord
              )

            );


          rect(
            cursorX +
              2,

            y -
              fontSize *
              0.86,

            1.45,

            fontSize *
              1.06
          );

        }


        pop();

      }

    }


    drawingContext.restore();


    // ============================================================
    // TEXT VIEWPORT EDGE FADE
    // ============================================================

    noStroke();


    for (
      let i = 0;
      i <
      13;
      i++
    ) {

      const a =
        32 *
        (
          1 -
          i /
          13
        );


      fill(
        255,
        a
      );


      rect(
        l.margin,

        l.textTop +
          i,

        l.columnW,

        1
      );


      rect(
        l.margin,

        l.textBottom -
          i,

        l.columnW,

        1
      );

    }



  },


  // ==============================================================
  // CLICK NAVIGATION
  // ==============================================================

  mousePressed() {

    const l =
      this.layout();


    if (
      mouseY >
      height -
        62
    ) {

      if (
        mouseX >
        width *
          0.57
      ) {

        startParagraphTransition(
          this,
          1,
          "x"
        );

      }

      else if (
        mouseX <
        width *
          0.43
      ) {

        startParagraphTransition(
          this,
          -1,
          "x"
        );

      }

    }

  },


  // ==============================================================
  // KEYBOARD NAVIGATION
  // ==============================================================

  keyPressed(key) {

    if (
      key ===
        "ArrowRight" ||
      key ===
        "d"
    ) {

      startParagraphTransition(
        this,
        1,
        "x"
      );

    }

    else if (
      key ===
        "ArrowLeft" ||
      key ===
        "a"
    ) {

      startParagraphTransition(
        this,
        -1,
        "x"
      );

    }

    else if (
      key ===
      "ArrowDown"
    ) {

      if (
        this.localScroll <
        this.maxScroll -
          2
      ) {

        this.localScroll =
          Math.min(

            this.maxScroll,

            this.localScroll +
              ARTICLE.lineHeight *
              3

          );

      }

      else {

        startParagraphTransition(
          this,
          1,
          "y"
        );

      }

    }

    else if (
      key ===
      "ArrowUp"
    ) {

      if (
        this.localScroll >
        1
      ) {

        this.localScroll =
          Math.max(

            0,

            this.localScroll -
              ARTICLE.lineHeight *
              3

          );

      }

      else {

        startParagraphTransition(
          this,
          -1,
          "y"
        );

      }

    }


    return false;

  }

});


// ================================================================
// PREPARE PASSAGES
// ================================================================

function preparePassages(
  source
) {

  const blocks =
    source
      .trim()
      .split(
        /\n\s*\n/
      )
      .map(
        s =>
          s.trim()
      )
      .filter(
        Boolean
      );


  const units =
    [];


  const count =
    s =>
      s
        .split(
          /\s+/
        )
        .filter(
          Boolean
        )
        .length;


  for (
    const block
    of blocks
  ) {

    if (
      count(block) <=
      ARTICLE.maxWords
    ) {

      units.push(
        block
      );

      continue;

    }


    const sentences =
      block.match(
        /[^.!?]+(?:[.!?]+[”’"']?|$)/g
      ) ||
      [
        block
      ];


    let buffer =
      "";


    for (
      const sentence
      of sentences
    ) {

      if (
        buffer &&
        count(
          buffer +
          " " +
          sentence
        ) >
        ARTICLE.maxWords
      ) {

        units.push(
          buffer.trim()
        );


        buffer =
          "";

      }


      buffer +=
        " " +
        sentence.trim();

    }


    if (
      buffer.trim()
    ) {

      units.push(
        buffer.trim()
      );

    }

  }


  const passages =
    [];


  let hold =
    [];


  let words =
    0;


  function flush() {

    if (
      !hold.length
    ) {

      return;

    }


    const parts =
      hold.slice();


    passages.push({

      parts,

      text:
        parts.join(
          "\n\n"
        )

    });


    hold =
      [];


    words =
      0;

  }


  units.forEach(
    unit => {

      const n =
        count(
          unit
        );


      if (
        hold.length &&
        (
          words +
            n >
            ARTICLE.maxWords ||

          (
            words >=
              ARTICLE.targetWords &&
            n >
              25
          )
        )
      ) {

        flush();

      }


      hold.push(
        unit
      );


      words +=
        n;


      if (
        words >=
        ARTICLE.targetWords
      ) {

        flush();

      }

    }
  );


  flush();


  return passages;

}


// ================================================================
// MAKE PARAGRAPH
// ================================================================

function makeParagraph(
  text,
  parts,
  index
) {

  const words =
    [];


  let nextHiddenGroup =
    0;


  // --------------------------------------------------------------
  // MAKE ONE WORD OBJECT
  // --------------------------------------------------------------

  function makeWord(
    target,
    paragraphStart,
    hiddenGroup
  ) {

    const guesses =
      generateGuesses(
        target
      );


    const eligible =
      guesses.length >
      1;


    return {

      target,

      displayWord:
        target,

      guesses,


      // ----------------------------------------------------------
      // Reader-driven mutation
      // ----------------------------------------------------------

      randomChangeTimer:
        ARTICLE.wordChangeFrames,

      hoverFrames:
        0,

      releaseFrames:
        0,


      // ----------------------------------------------------------
      // Automatic mutation
      // ----------------------------------------------------------

      autoMutates:
        eligible &&
        random() <
          ARTICLE.autoMutationChance,


      autoMutationTimer:
        floor(

          random(

            ARTICLE.autoMutationMinFrames,

            ARTICLE.autoMutationMaxFrames

          )

        ),


      // ----------------------------------------------------------
      // Reveal / decay
      // ----------------------------------------------------------

      revealAmount:
        hiddenGroup >=
        0

          ? 0

          : 1,


      revealHold:
        0,


      revealHoldOffset:
        floor(
          random(
            -18,
            30
          )
        ),


      revealDelay:
        floor(

          random(

            0,

            ARTICLE.revealStaggerMax

          )

        ),


      revealSpeed:
        random(

          ARTICLE.revealSpeedMin,

          ARTICLE.revealSpeedMax

        ),


      revealFadeSpeed:
        random(

          ARTICLE.revealFadeMin,

          ARTICLE.revealFadeMax

        ),


      decayAmount:
        hiddenGroup >=
        0

          ? random(
              0,
              0.035
            )

          : 0,


      decayTarget:
        hiddenGroup >=
        0

          ? random(
              0,
              0.035
            )

          : 0,


      decayRetargetTimer:
        floor(

          random(

            ARTICLE.decayRetargetMin,

            ARTICLE.decayRetargetMax

          )

        ),


      decayLerpSpeed:
        random(

          ARTICLE.decayLerpMin,

          ARTICLE.decayLerpMax

        ),


      hiddenGroup,


      // ----------------------------------------------------------
      // Typewriter irregularity
      // ----------------------------------------------------------

      slotTilt:
        random(
          -0.008,
          0.008
        ),


      jitterX:
        random(
          -0.20,
          0.20
        ),


      jitterY:
        random(
          -0.22,
          0.22
        ),


      paragraphStart

    };

  }


  // --------------------------------------------------------------
  // PROCESS ORIGINAL PARAGRAPHS
  // --------------------------------------------------------------

  parts.forEach(
    (
      part,
      p
    ) => {

      const targets =
        part
          .split(
            /\s+/
          )
          .filter(
            Boolean
          );


      // ----------------------------------------------------------
      // KEEP SHORT HEADINGS VISIBLE
      // ----------------------------------------------------------

      const looksLikeHeading =

        targets.length <=
          7 ||

        part.includes(
          "//"
        ) ||

        /^(Question|Missuse)$/i.test(
          part.trim()
        );


      if (
        looksLikeHeading
      ) {

        targets.forEach(
          (
            target,
            i
          ) => {

            words.push(

              makeWord(

                target,

                p >
                  0 &&
                i ===
                  0,

                -1

              )

            );

          }
        );


        return;

      }


      // ----------------------------------------------------------
      // ALTERNATE VISIBLE + OBSCURED PHRASE BANDS
      // ----------------------------------------------------------

      let cursor =
        0;


      let hide =
        random() <
        0.22;


      while (
        cursor <
        targets.length
      ) {

        const minLen =
          hide

            ? ARTICLE.hiddenPhraseMin

            : ARTICLE.visiblePhraseMin;


        const maxLen =
          hide

            ? ARTICLE.hiddenPhraseMax

            : ARTICLE.visiblePhraseMax;


        const span =
          Math.max(

            1,

            floor(

              random(

                minLen,

                maxLen +
                  1

              )

            )

          );


        const group =
          hide

            ? nextHiddenGroup++

            : -1;


        for (
          let j = 0;

          j <
            span &&
          cursor <
            targets.length;

          j++,
          cursor++
        ) {

          const target =
            targets[
              cursor
            ];


          words.push(

            makeWord(

              target,

              p >
                0 &&
              cursor ===
                0,

              group

            )

          );

        }


        hide =
          !hide;

      }

    }
  );


  return {

    text,

    words,

    index

  };

}


// ================================================================
// WORD LAYOUT
// ================================================================

function layoutWords(
  p,
  left,
  columnWidth,
  lineHeight,
  paragraphGap
) {

  let x =
    left;


  let y =
    0;


  let slots =
    [];


  for (
    const word
    of p.words
  ) {

    if (
      word.paragraphStart
    ) {

      x =
        left;


      y +=
        lineHeight +
        paragraphGap;

    }


    const alternatives = [

      word.target,

      ...word.guesses

    ];


    const maxW =
      Math.max(

        ...alternatives.map(

          a =>
            textWidth(
              a
            )

        )

      );


    if (
      x >
        left &&

      x +
        maxW >
        left +
        columnWidth
    ) {

      x =
        left;


      y +=
        lineHeight;

    }


    slots.push({

      x,

      y,

      width:
        maxW,

      word

    });


    x +=
      maxW +
      textWidth(
        " "
      );

  }


  return {

    slots,

    height:
      y +
      lineHeight +
      12

  };

}


// ================================================================
// SEMANTIC MUTATION BANK
// ================================================================

function generateGuesses(
  word
) {

  const map = {

    // ============================================================
    // CUSTODY / POWER / LEGITIMACY
    // ============================================================

    custody: [
      "custody",
      "authority",
      "possession",
      "stewardship",
      "control",
      "guardianship"
    ],

    custodial: [
      "custodial",
      "possessive",
      "regulatory",
      "controlling",
      "stewarding"
    ],

    authority: [
      "authority",
      "power",
      "control",
      "jurisdiction",
      "command",
      "permission"
    ],

    power: [
      "power",
      "authority",
      "capacity",
      "control",
      "leverage",
      "command"
    ],

    control: [
      "control",
      "authority",
      "custody",
      "constraint",
      "command",
      "governance"
    ],

    ownership: [
      "ownership",
      "possession",
      "custody",
      "title",
      "rights",
      "proprietorship"
    ],

    possession: [
      "possession",
      "custody",
      "holding",
      "control",
      "ownership",
      "command"
    ],

    proprietor: [
      "proprietor",
      "owner",
      "gatekeeper",
      "custodian",
      "controller",
      "holder"
    ],

    right: [
      "right",
      "claim",
      "permission",
      "entitlement",
      "authority"
    ],

    rights: [
      "rights",
      "claims",
      "permissions",
      "entitlements",
      "authorities"
    ],

    legitimacy: [
      "legitimacy",
      "authorisation",
      "sanction",
      "permission",
      "right",
      "acceptance"
    ],

    legitimate: [
      "legitimate",
      "authorised",
      "sanctioned",
      "permitted",
      "recognised"
    ],

    permission: [
      "permission",
      "authorisation",
      "approval",
      "consent",
      "licence",
      "sanction"
    ],

    permissions: [
      "permissions",
      "authorisations",
      "approvals",
      "consents",
      "licences",
      "sanctions"
    ],

    authorised: [
      "authorised",
      "licensed",
      "approved",
      "sanctioned",
      "permitted",
      "legitimate"
    ],

    unauthorised: [
      "unauthorised",
      "unlicensed",
      "unofficial",
      "illicit",
      "unsanctioned",
      "unpermitted"
    ],


    // ============================================================
    // CLAIMS / PARTIES / CONTEST
    // ============================================================

    claim: [
      "claim",
      "right",
      "interest",
      "stake",
      "demand",
      "attachment"
    ],

    claims: [
      "claims",
      "rights",
      "interests",
      "stakes",
      "demands",
      "attachments"
    ],

    claimant: [
      "claimant",
      "holder",
      "party",
      "stakeholder",
      "subject"
    ],

    claimants: [
      "claimants",
      "holders",
      "parties",
      "stakeholders",
      "subjects"
    ],

    contest: [
      "contest",
      "challenge",
      "dispute",
      "oppose",
      "resist"
    ],

    contested: [
      "contested",
      "challenged",
      "disputed",
      "resisted",
      "unsettled"
    ],

    contestation: [
      "contestation",
      "challenge",
      "dispute",
      "appeal",
      "resistance"
    ],

    contestability: [
      "contestability",
      "challenge",
      "appeal",
      "dispute",
      "redress",
      "resistance"
    ],

    dispute: [
      "dispute",
      "challenge",
      "contest",
      "conflict",
      "objection"
    ],

    challenge: [
      "challenge",
      "contest",
      "dispute",
      "resist",
      "question"
    ],


    // ============================================================
    // OPERATIONS / ACTIONS
    // ============================================================

    operation: [
      "operation",
      "action",
      "procedure",
      "intervention",
      "act",
      "process"
    ],

    operations: [
      "operations",
      "actions",
      "procedures",
      "interventions",
      "acts",
      "processes"
    ],

    perform: [
      "perform",
      "execute",
      "conduct",
      "enact",
      "apply"
    ],

    performed: [
      "performed",
      "executed",
      "conducted",
      "enacted",
      "applied"
    ],

    exercise: [
      "exercise",
      "use",
      "enact",
      "deploy",
      "apply"
    ],

    exercised: [
      "exercised",
      "used",
      "enacted",
      "deployed",
      "applied"
    ],

    functioning: [
      "functioning",
      "operation",
      "performance",
      "execution",
      "activity"
    ],


    // ============================================================
    // INTERFERENCE / ALTERATION / VIOLENCE
    // ============================================================

    interference: [
      "interference",
      "intervention",
      "alteration",
      "handling",
      "intrusion",
      "disturbance"
    ],

    interfere: [
      "interfere",
      "intervene",
      "alter",
      "handle",
      "rearrange",
      "disturb"
    ],

    interferes: [
      "interferes",
      "intervenes",
      "alters",
      "rearranges",
      "disturbs"
    ],

    intervention: [
      "intervention",
      "alteration",
      "operation",
      "modification",
      "interference",
      "intrusion"
    ],

    interventions: [
      "interventions",
      "alterations",
      "operations",
      "modifications",
      "interferences",
      "intrusions"
    ],

    alteration: [
      "alteration",
      "change",
      "modification",
      "distortion",
      "intervention",
      "mutation"
    ],

    alterations: [
      "alterations",
      "changes",
      "modifications",
      "distortions",
      "interventions",
      "mutations"
    ],

    alter: [
      "alter",
      "modify",
      "change",
      "distort",
      "rearrange",
      "mutate"
    ],

    altered: [
      "altered",
      "modified",
      "changed",
      "distorted",
      "rearranged",
      "mutated"
    ],

    violence: [
      "violence",
      "coercion",
      "harm",
      "force",
      "foreclosure",
      "domination"
    ],

    destruction: [
      "destruction",
      "erasure",
      "damage",
      "loss",
      "foreclosure",
      "removal"
    ],

    destroyed: [
      "destroyed",
      "erased",
      "damaged",
      "lost",
      "removed",
      "foreclosed"
    ],

    distortion: [
      "distortion",
      "alteration",
      "degradation",
      "mutation",
      "interference"
    ],

    distortions: [
      "distortions",
      "alterations",
      "degradations",
      "mutations",
      "interferences"
    ],


    // ============================================================
    // SIX OPERATIONS
    // ============================================================

    retention: [
      "retention",
      "keeping",
      "storage",
      "archiving",
      "holding",
      "collection"
    ],

    reproduction: [
      "reproduction",
      "copying",
      "duplication",
      "replication",
      "instancing",
      "recopying"
    ],

    redistribution: [
      "redistribution",
      "circulation",
      "publication",
      "transmission",
      "routing",
      "sharing"
    ],

    transformation: [
      "transformation",
      "modification",
      "extraction",
      "recombination",
      "mutation",
      "reassembly"
    ],

    preservation: [
      "preservation",
      "repair",
      "migration",
      "emulation",
      "maintenance",
      "retention"
    ],

    design: [
      "design",
      "configuration",
      "architecture",
      "arrangement",
      "construction",
      "authorship"
    ],

    keeping: [
      "keeping",
      "holding",
      "retaining",
      "storing",
      "preserving"
    ],

    storing: [
      "storing",
      "keeping",
      "retaining",
      "archiving",
      "holding"
    ],

    archiving: [
      "archiving",
      "storing",
      "retaining",
      "preserving",
      "cataloguing"
    ],

    repairing: [
      "repairing",
      "restoring",
      "maintaining",
      "recovering",
      "preserving"
    ],

    migrating: [
      "migrating",
      "transferring",
      "converting",
      "moving",
      "preserving"
    ],

    emulating: [
      "emulating",
      "simulating",
      "reconstructing",
      "preserving",
      "reenacting"
    ],

    modifying: [
      "modifying",
      "altering",
      "editing",
      "transforming",
      "mutating"
    ],

    extracting: [
      "extracting",
      "removing",
      "isolating",
      "taking",
      "separating"
    ],

    recombining: [
      "recombining",
      "reassembling",
      "remixing",
      "rearranging",
      "composing"
    ],

    circulating: [
      "circulating",
      "distributing",
      "sharing",
      "routing",
      "transmitting"
    ],

    publishing: [
      "publishing",
      "distributing",
      "circulating",
      "releasing",
      "broadcasting"
    ],


    // ============================================================
    // PIRACY / TAKING / COPYING
    // ============================================================

    piracy: [
      "piracy",
      "appropriation",
      "duplication",
      "circulation",
      "seizure",
      "copying"
    ],

    pirate: [
      "pirate",
      "broadcaster",
      "appropriator",
      "operator",
      "custodian",
      "copyist"
    ],

    pirates: [
      "pirates",
      "broadcasters",
      "appropriators",
      "operators",
      "custodians",
      "copyists"
    ],

    theft: [
      "theft",
      "taking",
      "seizure",
      "appropriation",
      "removal",
      "dispossession"
    ],

    take: [
      "take",
      "seize",
      "copy",
      "acquire",
      "extract",
      "appropriate"
    ],

    taking: [
      "taking",
      "seizing",
      "copying",
      "acquiring",
      "extracting",
      "appropriating"
    ],

    acquired: [
      "acquired",
      "taken",
      "obtained",
      "copied",
      "seized",
      "inherited"
    ],

    acquisition: [
      "acquisition",
      "taking",
      "capture",
      "collection",
      "possession",
      "seizure"
    ],

    copy: [
      "copy",
      "instance",
      "duplicate",
      "reproduction",
      "version",
      "replica"
    ],

    copies: [
      "copies",
      "instances",
      "duplicates",
      "reproductions",
      "versions",
      "replicas"
    ],

    copying: [
      "copying",
      "duplicating",
      "replicating",
      "reproducing",
      "taking",
      "recirculating"
    ],

    copied: [
      "copied",
      "duplicated",
      "replicated",
      "reproduced",
      "taken",
      "recirculated"
    ],

    duplicate: [
      "duplicate",
      "copy",
      "instance",
      "replica",
      "version"
    ],

    duplicating: [
      "duplicating",
      "copying",
      "replicating",
      "reproducing",
      "instancing"
    ],

    duplication: [
      "duplication",
      "copying",
      "replication",
      "reproduction",
      "instancing"
    ],

    instance: [
      "instance",
      "copy",
      "version",
      "duplicate",
      "iteration"
    ],

    instances: [
      "instances",
      "copies",
      "versions",
      "duplicates",
      "iterations"
    ],

    original: [
      "original",
      "source",
      "master",
      "first",
      "origin"
    ],

    monopoly: [
      "monopoly",
      "control",
      "exclusivity",
      "authority",
      "command"
    ],


    // ============================================================
    // CIRCULATION / DISTRIBUTION / BROADCAST
    // ============================================================

    circulation: [
      "circulation",
      "distribution",
      "transmission",
      "movement",
      "recirculation",
      "exchange"
    ],

    distribution: [
      "distribution",
      "allocation",
      "circulation",
      "routing",
      "sharing",
      "delivery"
    ],

    distributed: [
      "distributed",
      "circulated",
      "shared",
      "routed",
      "dispersed",
      "allocated"
    ],

    redistribute: [
      "redistribute",
      "circulate",
      "share",
      "reroute",
      "republish"
    ],

    transmission: [
      "transmission",
      "broadcast",
      "circulation",
      "transfer",
      "relay",
      "signal"
    ],

    broadcast: [
      "broadcast",
      "transmission",
      "signal",
      "circulation",
      "relay"
    ],

    broadcasting: [
      "broadcasting",
      "transmitting",
      "circulating",
      "relaying",
      "distributing"
    ],

    signal: [
      "signal",
      "broadcast",
      "transmission",
      "frequency",
      "noise",
      "relay"
    ],

    network: [
      "network",
      "infrastructure",
      "system",
      "circuit",
      "route",
      "web"
    ],

    networks: [
      "networks",
      "infrastructures",
      "systems",
      "circuits",
      "routes",
      "webs"
    ],


    // ============================================================
    // ENCOUNTER / ACCESS / USE
    // ============================================================

    encounter: [
      "encounter",
      "access",
      "reception",
      "viewing",
      "use",
      "contact"
    ],

    encounters: [
      "encounters",
      "accesses",
      "receptions",
      "viewings",
      "uses",
      "contacts"
    ],

    access: [
      "access",
      "availability",
      "entry",
      "reach",
      "permission",
      "proximity"
    ],

    accessibility: [
      "accessibility",
      "availability",
      "reach",
      "openness",
      "entry"
    ],

    accessible: [
      "accessible",
      "available",
      "reachable",
      "open",
      "obtainable",
      "operable"
    ],

    inaccessible: [
      "inaccessible",
      "unavailable",
      "closed",
      "unreachable",
      "withheld"
    ],

    available: [
      "available",
      "accessible",
      "extractable",
      "modifiable",
      "operable",
      "reachable"
    ],

    availability: [
      "availability",
      "access",
      "presence",
      "openness",
      "reach"
    ],

    use: [
      "use",
      "reuse",
      "misuse",
      "repurposing",
      "appropriation",
      "handling"
    ],

    uses: [
      "uses",
      "reuses",
      "misuses",
      "repurposings",
      "appropriations",
      "handlings"
    ],

    misuse: [
      "misuse",
      "reuse",
      "repurposing",
      "appropriation",
      "interference",
      "deviation"
    ],

    capacity: [
      "capacity",
      "ability",
      "capability",
      "power",
      "means",
      "potential"
    ],

    ability: [
      "ability",
      "capacity",
      "capability",
      "power",
      "means",
      "potential"
    ],

    capable: [
      "capable",
      "able",
      "equipped",
      "empowered",
      "enabled"
    ],

    means: [
      "means",
      "method",
      "capacity",
      "instrument",
      "route",
      "mechanism"
    ],


    // ============================================================
    // SYSTEMS / CONDITIONS / DESIGN
    // ============================================================

    system: [
      "system",
      "apparatus",
      "infrastructure",
      "architecture",
      "interface",
      "mechanism"
    ],

    systems: [
      "systems",
      "apparatuses",
      "infrastructures",
      "architectures",
      "interfaces",
      "mechanisms"
    ],

    infrastructure: [
      "infrastructure",
      "network",
      "apparatus",
      "system",
      "platform",
      "scaffolding"
    ],

    infrastructures: [
      "infrastructures",
      "networks",
      "apparatuses",
      "systems",
      "platforms",
      "scaffoldings"
    ],

    technical: [
      "technical",
      "operational",
      "material",
      "procedural",
      "computational",
      "mechanical"
    ],

    operational: [
      "operational",
      "technical",
      "practical",
      "executable",
      "functional",
      "procedural"
    ],

    practical: [
      "practical",
      "operational",
      "material",
      "effective",
      "actual",
      "applied"
    ],

    computational: [
      "computational",
      "digital",
      "algorithmic",
      "programmed",
      "networked",
      "procedural"
    ],

    programming: [
      "programming",
      "coding",
      "authoring",
      "scripting",
      "construction"
    ],

    software: [
      "software",
      "code",
      "system",
      "program",
      "apparatus"
    ],

    condition: [
      "condition",
      "constraint",
      "permission",
      "rule",
      "term",
      "parameter"
    ],

    conditions: [
      "conditions",
      "constraints",
      "permissions",
      "rules",
      "terms",
      "parameters"
    ],

    arrangement: [
      "arrangement",
      "configuration",
      "order",
      "structure",
      "system",
      "composition"
    ],

    arrangements: [
      "arrangements",
      "configurations",
      "orders",
      "structures",
      "systems",
      "compositions"
    ],

    determine: [
      "determine",
      "govern",
      "set",
      "constrain",
      "author",
      "define"
    ],

    determines: [
      "determines",
      "governs",
      "sets",
      "constrains",
      "authors",
      "defines"
    ],

    determined: [
      "determined",
      "governed",
      "set",
      "constrained",
      "authored",
      "defined"
    ],

    permit: [
      "permit",
      "allow",
      "enable",
      "authorise",
      "admit"
    ],

    permits: [
      "permits",
      "allows",
      "enables",
      "authorises",
      "admits"
    ],

    permitting: [
      "permitting",
      "allowing",
      "enabling",
      "authorising",
      "admitting"
    ],

    allow: [
      "allow",
      "permit",
      "enable",
      "admit",
      "authorise"
    ],

    allows: [
      "allows",
      "permits",
      "enables",
      "admits",
      "authorises"
    ],

    allowed: [
      "allowed",
      "permitted",
      "enabled",
      "admitted",
      "authorised"
    ],

    enable: [
      "enable",
      "permit",
      "allow",
      "activate",
      "make"
    ],

    enabled: [
      "enabled",
      "permitted",
      "allowed",
      "activated",
      "opened"
    ],


    // ============================================================
    // OBJECT / MATERIAL / SOURCE / ARCHIVE
    // ============================================================

    object: [
      "object",
      "artefact",
      "file",
      "record",
      "work",
      "thing"
    ],

    objects: [
      "objects",
      "artefacts",
      "files",
      "records",
      "works",
      "things"
    ],

    file: [
      "file",
      "copy",
      "instance",
      "record",
      "object",
      "container"
    ],

    files: [
      "files",
      "copies",
      "instances",
      "records",
      "objects",
      "containers"
    ],

    material: [
      "material",
      "source",
      "record",
      "artefact",
      "matter",
      "content"
    ],

    cultural: [
      "cultural",
      "archival",
      "historical",
      "collective",
      "social"
    ],

    source: [
      "source",
      "original",
      "record",
      "master",
      "origin",
      "parent"
    ],

    sources: [
      "sources",
      "originals",
      "records",
      "masters",
      "origins",
      "parents"
    ],

    archive: [
      "archive",
      "collection",
      "repository",
      "holding",
      "record",
      "store"
    ],

    archives: [
      "archives",
      "collections",
      "repositories",
      "holdings",
      "records",
      "stores"
    ],

    archival: [
      "archival",
      "historical",
      "documentary",
      "preserved",
      "recorded",
      "collected"
    ],

    image: [
      "image",
      "frame",
      "record",
      "copy",
      "representation",
      "picture"
    ],

    images: [
      "images",
      "frames",
      "records",
      "copies",
      "representations",
      "pictures"
    ],

    film: [
      "film",
      "recording",
      "work",
      "sequence",
      "document"
    ],

    controller: [
      "controller",
      "interface",
      "instrument",
      "device",
      "input"
    ],

    interfaces: [
      "interfaces",
      "systems",
      "controls",
      "surfaces",
      "gateways"
    ],


    // ============================================================
    // HISTORY / PROVENANCE / EVIDENCE / MEANING
    // ============================================================

    history: [
      "history",
      "record",
      "provenance",
      "memory",
      "account",
      "lineage"
    ],

    histories: [
      "histories",
      "records",
      "provenances",
      "memories",
      "accounts",
      "lineages"
    ],

    provenance: [
      "provenance",
      "origin",
      "lineage",
      "history",
      "chain",
      "source"
    ],

    metadata: [
      "metadata",
      "description",
      "provenance",
      "record",
      "context",
      "annotation"
    ],

    evidence: [
      "evidence",
      "trace",
      "record",
      "proof",
      "residue",
      "testimony"
    ],

    meaning: [
      "meaning",
      "context",
      "reading",
      "significance",
      "relation",
      "sense"
    ],

    context: [
      "context",
      "setting",
      "relation",
      "history",
      "frame",
      "situation"
    ],

    credit: [
      "credit",
      "attribution",
      "recognition",
      "acknowledgement",
      "authorship"
    ],

    credited: [
      "credited",
      "attributed",
      "named",
      "acknowledged",
      "recognised"
    ],

    attribution: [
      "attribution",
      "credit",
      "authorship",
      "provenance",
      "acknowledgement",
      "naming"
    ],

    authorship: [
      "authorship",
      "ownership",
      "attribution",
      "origination",
      "credit",
      "authority"
    ],

    recognition: [
      "recognition",
      "identification",
      "legibility",
      "matching",
      "credit",
      "acknowledgement"
    ],


    // ============================================================
    // PRESERVATION / RECOVERY / FIDELITY
    // ============================================================

    preserve: [
      "preserve",
      "retain",
      "repair",
      "maintain",
      "carry",
      "keep"
    ],

    preserves: [
      "preserves",
      "retains",
      "repairs",
      "maintains",
      "carries",
      "keeps"
    ],

    preserved: [
      "preserved",
      "retained",
      "repaired",
      "maintained",
      "carried",
      "kept"
    ],

    preserving: [
      "preserving",
      "retaining",
      "repairing",
      "maintaining",
      "carrying",
      "keeping"
    ],

    repair: [
      "repair",
      "restoration",
      "maintenance",
      "recovery",
      "preservation",
      "mending"
    ],

    restoration: [
      "restoration",
      "repair",
      "recovery",
      "reconstruction",
      "preservation"
    ],

    migration: [
      "migration",
      "transfer",
      "conversion",
      "translation",
      "preservation",
      "movement"
    ],

    emulation: [
      "emulation",
      "simulation",
      "reconstruction",
      "preservation",
      "reenactment",
      "imitation"
    ],

    maintenance: [
      "maintenance",
      "upkeep",
      "repair",
      "care",
      "preservation",
      "sustaining"
    ],

    recover: [
      "recover",
      "restore",
      "retrieve",
      "reconstruct",
      "return"
    ],

    recovered: [
      "recovered",
      "restored",
      "retrieved",
      "reconstructed",
      "returned"
    ],

    recovery: [
      "recovery",
      "restoration",
      "retrieval",
      "reconstruction",
      "return"
    ],

    fidelity: [
      "fidelity",
      "accuracy",
      "faithfulness",
      "preservation",
      "fixity"
    ],

    intact: [
      "intact",
      "whole",
      "unchanged",
      "preserved",
      "complete"
    ],


    // ============================================================
    // TEMPORALITY / FUTURES
    // ============================================================

    future: [
      "future",
      "trajectory",
      "afterlife",
      "possibility",
      "continuation",
      "destination"
    ],

    futures: [
      "futures",
      "trajectories",
      "afterlives",
      "possibilities",
      "continuations",
      "destinations"
    ],

    consequence: [
      "consequence",
      "effect",
      "outcome",
      "afterlife",
      "result",
      "remainder"
    ],

    consequences: [
      "consequences",
      "effects",
      "outcomes",
      "afterlives",
      "results",
      "remainders"
    ],

    possible: [
      "possible",
      "available",
      "conceivable",
      "reachable",
      "latent"
    ],

    possibility: [
      "possibility",
      "potential",
      "future",
      "option",
      "opening"
    ],

    possibilities: [
      "possibilities",
      "potentials",
      "futures",
      "options",
      "openings"
    ],

    foreclose: [
      "foreclose",
      "close",
      "prevent",
      "erase",
      "block",
      "deny"
    ],

    forecloses: [
      "forecloses",
      "closes",
      "prevents",
      "erases",
      "blocks",
      "denies"
    ],

    reversible: [
      "reversible",
      "recoverable",
      "undoable",
      "restorable",
      "contestable"
    ],

    reversibility: [
      "reversibility",
      "recoverability",
      "restoration",
      "rollback",
      "undoing"
    ],

    irreversible: [
      "irreversible",
      "destructive",
      "permanent",
      "unrecoverable",
      "fixed"
    ],

    intermediate: [
      "intermediate",
      "transitional",
      "temporary",
      "partial",
      "inbetween"
    ],


    // ============================================================
    // BENEFIT / VALUE / DISTRIBUTION
    // ============================================================

    benefit: [
      "benefit",
      "gain",
      "value",
      "advantage",
      "return"
    ],

    benefits: [
      "benefits",
      "value",
      "access",
      "recognition",
      "returns",
      "gains"
    ],

    value: [
      "value",
      "benefit",
      "worth",
      "return",
      "gain"
    ],

    economic: [
      "economic",
      "commercial",
      "financial",
      "material",
      "market"
    ],

    allocation: [
      "allocation",
      "distribution",
      "assignment",
      "apportionment",
      "routing"
    ],


    // ============================================================
    // PEOPLE / ROLES
    // ============================================================

    participant: [
      "participant",
      "user",
      "operator",
      "reader",
      "intervener",
      "actor"
    ],

    participants: [
      "participants",
      "users",
      "operators",
      "readers",
      "interveners",
      "actors"
    ],

    user: [
      "user",
      "participant",
      "operator",
      "reader",
      "intervener",
      "actor"
    ],

    users: [
      "users",
      "participants",
      "operators",
      "readers",
      "interveners",
      "actors"
    ],

    designer: [
      "designer",
      "author",
      "programmer",
      "custodian",
      "operator",
      "architect"
    ],

    technologist: [
      "technologist",
      "programmer",
      "designer",
      "custodian",
      "operator",
      "builder"
    ],

    programmer: [
      "programmer",
      "designer",
      "author",
      "operator",
      "custodian",
      "builder"
    ],

    maker: [
      "maker",
      "author",
      "creator",
      "producer",
      "claimant",
      "originator"
    ],

    collector: [
      "collector",
      "keeper",
      "archivist",
      "holder",
      "custodian",
      "gatherer"
    ],

    artist: [
      "artist",
      "maker",
      "author",
      "appropriator",
      "composer",
      "producer"
    ],

    filmmaker: [
      "filmmaker",
      "maker",
      "author",
      "producer",
      "creator"
    ],

    person: [
      "person",
      "subject",
      "participant",
      "individual",
      "claimant"
    ],

    people: [
      "people",
      "subjects",
      "participants",
      "individuals",
      "claimants"
    ],


    // ============================================================
    // APPETITE / CARE / DESIRE / DEVOTION
    // ============================================================

    appetite: [
      "appetite",
      "desire",
      "hunger",
      "impulse",
      "attachment",
      "want"
    ],

    desire: [
      "desire",
      "appetite",
      "urge",
      "attachment",
      "want",
      "longing"
    ],

    care: [
      "care",
      "stewardship",
      "maintenance",
      "protection",
      "preservation",
      "attention"
    ],

    pleasure: [
      "pleasure",
      "satisfaction",
      "thrill",
      "desire",
      "reward",
      "delight"
    ],

    devotion: [
      "devotion",
      "care",
      "attachment",
      "preservation",
      "possession",
      "love"
    ],

    love: [
      "love",
      "care",
      "attachment",
      "devotion",
      "possession",
      "desire"
    ],


    // ============================================================
    // UNOFFICIAL / INSTITUTIONAL
    // ============================================================

    unofficial: [
      "unofficial",
      "unauthorised",
      "informal",
      "illicit",
      "parallel",
      "unlicensed"
    ],

    official: [
      "official",
      "authorised",
      "licensed",
      "institutional",
      "sanctioned"
    ],

    institutional: [
      "institutional",
      "official",
      "authorised",
      "organised",
      "formal"
    ],

    institution: [
      "institution",
      "archive",
      "authority",
      "organisation",
      "repository"
    ],

    institutions: [
      "institutions",
      "archives",
      "authorities",
      "organisations",
      "repositories"
    ],

    restriction: [
      "restriction",
      "constraint",
      "limit",
      "boundary",
      "prohibition"
    ],

    restrictions: [
      "restrictions",
      "constraints",
      "limits",
      "boundaries",
      "prohibitions"
    ],


    // ============================================================
    // PRACTICE / MAKING / CONSTRUCTION
    // ============================================================

    practice: [
      "practice",
      "method",
      "work",
      "procedure",
      "making",
      "discipline"
    ],

    practices: [
      "practices",
      "methods",
      "works",
      "procedures",
      "makings",
      "disciplines"
    ],

    construction: [
      "construction",
      "assembly",
      "design",
      "building",
      "formation",
      "making"
    ],

    building: [
      "building",
      "constructing",
      "authoring",
      "assembling",
      "making",
      "designing"
    ],

    built: [
      "built",
      "constructed",
      "authored",
      "assembled",
      "made",
      "designed"
    ],

    making: [
      "making",
      "building",
      "authoring",
      "constructing",
      "producing",
      "assembling"
    ],

    work: [
      "work",
      "practice",
      "labour",
      "making",
      "production",
      "operation"
    ],

    produce: [
      "produce",
      "make",
      "generate",
      "construct",
      "yield",
      "create"
    ],

    produces: [
      "produces",
      "makes",
      "generates",
      "constructs",
      "yields",
      "creates"
    ],

    produced: [
      "produced",
      "made",
      "generated",
      "constructed",
      "yielded",
      "created"
    ],


    // ============================================================
    // PARTICIPATION / RELATION
    // ============================================================

    participation: [
      "participation",
      "involvement",
      "access",
      "use",
      "engagement",
      "intervention"
    ],

    relation: [
      "relation",
      "connection",
      "arrangement",
      "link",
      "association"
    ],

    relations: [
      "relations",
      "connections",
      "arrangements",
      "links",
      "associations"
    ],

    relationship: [
      "relationship",
      "relation",
      "connection",
      "arrangement",
      "link"
    ],

    relationships: [
      "relationships",
      "relations",
      "connections",
      "arrangements",
      "links"
    ],

    shared: [
      "shared",
      "distributed",
      "collective",
      "common",
      "joint"
    ],

    share: [
      "share",
      "distribute",
      "circulate",
      "divide",
      "allocate"
    ],


    // ============================================================
    // RECOMBINATION / REARRANGEMENT
    // ============================================================

    recombination: [
      "recombination",
      "sampling",
      "reuse",
      "editing",
      "reassembly",
      "remixing"
    ],

    rearrange: [
      "rearrange",
      "reorder",
      "recombine",
      "remix",
      "reconfigure",
      "recompose"
    ],

    rearranged: [
      "rearranged",
      "reordered",
      "recombined",
      "remixed",
      "reconfigured",
      "recomposed"
    ],


    // ============================================================
    // DECISION / CRITERIA / EVALUATION
    // ============================================================

    decision: [
      "decision",
      "choice",
      "judgement",
      "determination",
      "selection"
    ],

    decisions: [
      "decisions",
      "choices",
      "judgements",
      "determinations",
      "selections"
    ],

    criteria: [
      "criteria",
      "tests",
      "measures",
      "questions",
      "conditions"
    ],

    examine: [
      "examine",
      "inspect",
      "test",
      "read",
      "interrogate"
    ],

    examines: [
      "examines",
      "inspects",
      "tests",
      "reads",
      "interrogates"
    ],

    examining: [
      "examining",
      "inspecting",
      "testing",
      "reading",
      "interrogating"
    ],

    question: [
      "question",
      "problem",
      "test",
      "inquiry",
      "challenge"
    ],

    questions: [
      "questions",
      "problems",
      "tests",
      "inquiries",
      "challenges"
    ],


    // ============================================================
    // OPEN / CLOSE / WITHHOLD
    // ============================================================

    open: [
      "open",
      "expose",
      "release",
      "permit",
      "unlock"
    ],

    opens: [
      "opens",
      "exposes",
      "releases",
      "permits",
      "unlocks"
    ],

    withhold: [
      "withhold",
      "restrict",
      "retain",
      "deny",
      "close"
    ],

    withholding: [
      "withholding",
      "restricting",
      "retaining",
      "denying",
      "closing"
    ],

    remains: [
      "remains",
      "persists",
      "survives",
      "stays",
      "continues"
    ],

    remain: [
      "remain",
      "persist",
      "survive",
      "stay",
      "continue"
    ],

    survival: [
      "survival",
      "persistence",
      "continuation",
      "preservation",
      "afterlife"
    ],

    survives: [
      "survives",
      "persists",
      "continues",
      "remains",
      "endures"
    ]

  };


  // ==============================================================
  // MATCH WORD WHILE PRESERVING PUNCTUATION
  // ==============================================================

  const match =
    word.match(
      /^([^A-Za-z]*)([A-Za-z]+)([^A-Za-z]*)$/
    );


  if (
    !match
  ) {

    return [
      word
    ];

  }


  const [
    ,
    prefix,
    stem,
    suffix
  ] =
    match;


  const bank =
    map[
      stem.toLowerCase()
    ];


  if (
    !bank
  ) {

    return [
      word
    ];

  }


  const isCapitalised =
    stem[0] ===
    stem[0].toUpperCase();


  const transformed =
    bank.map(
      v => {

        const replacement =
          isCapitalised

            ? v[0].toUpperCase() +
              v.slice(1)

            : v;


        return (
          prefix +
          replacement +
          suffix
        );

      }
    );


  return [

    ...new Set([

      word,

      ...transformed

    ])

  ];

}


// ================================================================
// TYPEWRITER BLEED
// ================================================================

function drawBleedingTypeWord(
  word,
  x,
  y,
  alpha,
  tilt
) {

  push();


  translate(
    x,
    y
  );


  rotate(
    tilt
  );


  noStroke();


  const b =
    ARTICLE.typeBleed;


  fill(
    27,
    27,
    27,

    alpha *
      0.15 *
      b
  );


  text(
    word,

    -0.48,

    0.14
  );


  fill(
    27,
    27,
    27,

    alpha *
      0.12 *
      b
  );


  text(
    word,

    0.32,

    -0.15
  );


  fill(
    ...INK_COLOUR,

    alpha
  );


  text(
    word,

    0,

    0
  );


  pop();

}


// ================================================================
// START PAGE TRANSITION
// ================================================================

function startParagraphTransition(
  sketch,
  direction,
  axis = "y"
) {

  if (
    transitioning ||
    scrollCooldown >
      0
  ) {

    return;

  }


  const proposed =
    constrain(

      sketch.currentParagraph +
        direction,

      0,

      sketch.paragraphs.length -
        1

    );


  if (
    proposed ===
    sketch.currentParagraph
  ) {

    return;

  }


  transitionDirection =
    direction;


  transitionAxis =
    axis;


  nextParagraph =
    proposed;


  transitionProgress =
    0;


  transitioning =
    true;


  scrollCooldown =
    9;

}


// ================================================================
// MOUSE / TRACKPAD WHEEL
// ================================================================

function mouseWheel(
  event
) {

  const sketch =
    SketchManager.modes[
      "videoText"
    ];


  if (
    SketchManager.current !==
    sketch
  ) {

    return true;

  }


  if (
    transitioning
  ) {

    return false;

  }


  const dx =
    event.deltaX ||
    0;


  const dy =
    event.deltaY ||
    event.delta ||
    0;


  // --------------------------------------------------------------
  // HORIZONTAL
  // --------------------------------------------------------------

  if (
    Math.abs(dx) >
    Math.abs(dy) *
      1.3
  ) {

    if (
      Math.abs(dx) >
      8
    ) {

      startParagraphTransition(

        sketch,

        dx >
          0

          ? 1

          : -1,

        "x"

      );

    }

  }


  // --------------------------------------------------------------
  // VERTICAL
  // --------------------------------------------------------------

  else if (
    Math.abs(dy) >
    1
  ) {

    const old =
      sketch.localScroll;


    sketch.localScroll =
      constrain(

        old +
          dy,

        0,

        sketch.maxScroll

      );


    if (
      old ===
        sketch.localScroll &&

      scrollCooldown ===
        0
    ) {

      startParagraphTransition(

        sketch,

        dy >
          0

          ? 1

          : -1,

        "y"

      );

    }

  }


  return false;

}