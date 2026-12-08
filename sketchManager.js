let SketchManager = {
  current: null,
  modes: {},

  setMode(name) {
    if (this.modes[name]) {
      this.current = this.modes[name];

      if (this.current.init) {
        this.current.init();
      }
    }
  },

  register(name, sketch) {
    this.modes[name] = sketch;
  },

  update() {
    if (this.current && this.current.draw) {
      this.current.draw();
    }
  },

  mousePressed(){

  if(this.current && this.current.mousePressed){

    this.current.mousePressed();

  }

},

  keyPressed(key) {
    if (this.current && this.current.keyPressed) {
      this.current.keyPressed(key);
    }
  }
};

