//  generative sketch — p5 instance mode, mounted to #-canvas
// so it doesn't conflict with the landing page hero (circles.js).

new p5(function (p) {
  const BALL_COUNT = 20;

  let balls = [];
  let maxSpeed = 7;
  let maxSize = 300;
  let bgOpacity = 0;
  let ballOpacity = 7;

  function randomBall(x, y) {
    const horizontalSpeed = p.random(maxSpeed * 0.25, maxSpeed) * (p.random() < 0.5 ? -1 : 1);
    return new Ball(x, y, horizontalSpeed, p.random(-maxSpeed, maxSpeed), maxSize);
  }

  function initBalls() {
    balls = [];
    for (let i = 0; i < BALL_COUNT; i++) {
      balls.push(randomBall(p.random(p.width), p.random(p.height)));
    }
  }

  p.setup = function () {
    let canvas = p.createCanvas(p.windowWidth, 300);
    canvas.parent('footer-canvas');
    p.background(255);
    p.blendMode(p.HARD_LIGHT);
    p.frameRate(20);
    initBalls();
  };

  p.mouseMoved = function () {
    if (p.mouseX < 0 || p.mouseX > p.width || p.mouseY < 0 || p.mouseY > p.height) {
      return;
    }
    balls.push(randomBall(p.mouseX, p.mouseY));
  };

  p.draw = function () {
    p.background(255, bgOpacity);

    for (let ball of balls) {
      ball.move();
      ball.bounce();
      ball.show();
    }
  };

  p.windowResized = function () {
    p.resizeCanvas(p.windowWidth, 300);
    p.background(255);
    initBalls();
  };

  class Ball {
    constructor(x, y, xspeed, yspeed, r) {
      this.x = x;
      this.y = y;
      this.xspeed = xspeed;
      this.yspeed = yspeed;
      this.r = r;
      this.rSize = p.random(this.r / 16, this.r);
    }

    move() {
      this.x += this.xspeed;
      this.y += this.yspeed;
    }

    // only bounces vertically so shapes can exit the sides
    bounce() {
      if (this.y > p.height || this.y < 0) {
        this.yspeed *= -1;
      }
    }

    show() {
      p.noStroke();
      p.rectMode(p.CENTER);
      p.strokeWeight(2);
      p.stroke(255, 80);
      p.fill(p.random(100, 255), p.random(0,104), p.random(0, 190), ballOpacity);
      p.circle(this.x, this.y, this.rSize);
    }
  }
}, 'footer-canvas');