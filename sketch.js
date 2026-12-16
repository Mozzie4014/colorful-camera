//10:20
let cam;
let resolution = 20;
let n = 1;
let rand = [];
let device;
let size;

async function pre() {
  try {
    let tempStream = await navigator.mediaDevices.getUserMedia({ video: true });
    tempStream.getTracks().forEach((track) => track.stop());

    let allDevices = await navigator.mediaDevices.enumerateDevices();
    device = allDevices.filter((d) => d.kind === "videoinput");

    let targetCamera = device[3] || device[0];

    if (targetCamera && targetCamera.deviceId) {
      cam = createCapture({
        audio: false,
        video: {
          deviceId: { exact: targetCamera.deviceId },
        },
      });
    } else {
      cam = createCapture(VIDEO);
    }
  } catch (err) {
    console.warn("Falling back to default camera:", err);
    cam = createCapture(VIDEO);
  }

  cam.hide();
  cam.size(width, height);
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  size = min(width, height) / 3;
  frameRate(60);
  go();
  ui();
  pre();
}

function go() {
  for (let i = 0; i < width * height * 4; i += 4) {
    rand[i + 0] = 1;
    rand[i + 1] = 1;
    rand[i + 2] = 1;
    rand[i + 3] = 1;
  }
}

function draw() {
  let startTime = millis();
  background(220);

  let modR = sliderR.value();
  let modG = sliderG.value();
  let modB = sliderB.value();

  let stepCount = 255 / sliderStep.value();
  let waveStrength = 0;

  if (cam) {
    cam.loadPixels();

    if (cam.pixels.length > 0) {
      for (let i = 0; i < cam.pixels.length; i += 4) {
        let r = cam.pixels[i + 0];
        let g = cam.pixels[i + 1];
        let b = cam.pixels[i + 2];

        cam.pixels[i] = wave(
          steps(r * modR * rand[i], stepCount),
          waveStrength,
          i
        );
        cam.pixels[i + 1] = wave(
          steps(g * modG * rand[i + 1], stepCount),
          waveStrength,
          i
        );
        cam.pixels[i + 2] = wave(
          steps(b * modB * rand[i + 2], stepCount),
          waveStrength,
          i
        );
      }

      cam.updatePixels();
      image(cam, 0, 0, width, height);
    }
  }
  if (mouseIsPressed && mouseX > width / 2) {
    textSize(size / 10);
    text(round(millis() - startTime), width - size, height - size);
  }
}

function wave(value, strength, pos) {
  return value;
  let size = 0.1;
  let x = pos % width;
  let y = Math.floor(pos / width);
  return value + Math.sin(x * size) * strength + Math.cos(y * size) * strength;
}

function steps(value, step) {
  return Math.floor(value / step) * step + step;
}

function ui() {
  back = createDiv("");
  back.size(size, size / 2);
  back.style("background-color", "rgba(100, 100, 100, 0.9)");
  back.style("border-radius", "16px");
  back.style("position", "absolute");
  back.style("top", "5px");
  back.style("left", "5px");
  back.style("border", "2px solid rgb(50, 50, 50)");
  back.style("box-sizing", "border-box");
  back.style("pointer-events", "none");

  // flexbox stuff
  back.style("display", "flex");
  back.style("flex-direction", "column");
  back.style("justify-content", "space-evenly");
  back.style("align-items", "center");

  // red slider
  sliderR = createSlider(0, 1, 1, 0.01);
  sliderR.parent(back);
  sliderR.size(size * 0.85, size * 0.08);
  sliderR.style("pointer-events", "auto");
  sliderR.style("accent-color", "rgb(255, 60, 60)");

  // green slider
  sliderG = createSlider(0, 1, 1, 0.01);
  sliderG.parent(back);
  sliderG.size(size * 0.85, size * 0.08);
  sliderG.style("pointer-events", "auto");
  sliderG.style("accent-color", "rgb(60, 255, 60)");

  // blue slider
  sliderB = createSlider(0, 1, 1, 0.01);
  sliderB.parent(back);
  sliderB.size(size * 0.85, size * 0.08);
  sliderB.style("pointer-events", "auto");
  sliderB.style("accent-color", "rgb(60, 130, 255)");

  // color steps slider
  sliderStep = createSlider(1.5, 100, 70, 0.1);
  sliderStep.parent(back);
  sliderStep.size(size * 0.85, size * 0.08);
  sliderStep.style("pointer-events", "auto");
  sliderStep.style("accent-color", "rgb(0, 0, 0)");
}

//
