// ==============================
// DOM REFERENCES
// ==============================
const video = document.getElementById("video");
const canvas = document.getElementById("video-canvas");
const countdownEl = document.getElementById("countdown");
const frame = document.getElementById("frame");
const captureBtn = document.getElementById("CaptureBtn");
const downloadBtn = document.getElementById("DownloadBtn");

//load frame check 

let frameReady = false;

frame.onload = () => {
  frameReady = true;
  console.log("Frame loaded");
};

// If already cached
if (frame.complete) {
  frameReady = true;
}

//camera
navigator.mediaDevices.getUserMedia({ video: true })
  .then(stream => {
    video.srcObject = stream;
  })
  .catch(err => {
    console.error(err);
    alert("Camera access denied!");
  });

//countdown button

captureBtn.addEventListener("click", () => {

  // Ensure camera is ready
  if (video.videoWidth === 0) {
    alert("Camera not ready yet!");
    return;
  }

  let count = 3;
  countdownEl.style.display = "block";
  countdownEl.innerText = count;

  const timer = setInterval(() => {
    count--;

    if (count > 0) {
      countdownEl.innerText = count;
    } else {
      clearInterval(timer);
      countdownEl.style.display = "none";

      const ctx = canvas.getContext("2d");

      // Set proper size
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      // Mirror effect
      ctx.save();
      ctx.scale(-1, 1);
      ctx.drawImage(video, -canvas.width, 0, canvas.width, canvas.height);
      ctx.restore();

      console.log("Captured:", canvas.width, canvas.height);

      // Show captured image
      video.style.display = "none";
      canvas.style.display = "block";
    }
  }, 1000);
});

downloadBtn.addEventListener("click", () => {

  if (!canvas.width || !canvas.height) {
    alert("Please capture first!");
    return;
  }

  if (!frameReady) {
    alert("Frame not loaded yet!");
    return;
  }
  //scalefactor
  const SCALE = 3

  // Use frame size as final output (matches UI)
  const downloadCanvas = document.createElement("canvas");
  downloadCanvas.width = frame.width*SCALE;
  downloadCanvas.height = frame.height*SCALE;

  const ctx = downloadCanvas.getContext("2d");
  ctx.imageSmoothingQuality = "high"; //for higher quality rendering

  // 🔥 Use EXACT positions from your CSS
  const x = 46*SCALE;
  const y = 195*SCALE;
  const w = 235*SCALE;
  const h = 180*SCALE;

  // Draw captured image INTO the camera slot
  ctx.drawImage(canvas, x, y, w, h);

  // Draw frame on top
  ctx.drawImage(frame, 0, 0, downloadCanvas.width, downloadCanvas.height);

  // Download
  downloadCanvas.toBlob((blob) => {
    if (!blob) {
      alert("Download failed");
      return;
    }

    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "photobooth.png";
    a.click();
  });
});