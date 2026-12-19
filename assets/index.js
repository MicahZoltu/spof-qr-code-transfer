'use strict';

// qrcode-generator encodes ISO-8859-1 by default; UTF-8 keeps emoji and accents intact.
qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];

const qrInput = document.getElementById('qr-input');
const qrImage = document.getElementById('qr-image');
const qrMessage = document.getElementById('qr-message');

function renderQr() {
	if (qrInput.value === '') {
		qrImage.hidden = true;
		qrImage.removeAttribute('src');
		qrMessage.textContent = '';
		return;
	}
	try {
		const qr = qrcode(0, 'L');
		qr.addData(qrInput.value);
		qr.make();
		qrImage.src = qr.createDataURL(4);
		qrImage.hidden = false;
		qrMessage.textContent = '';
	} catch (error) {
		qrImage.hidden = true;
		qrImage.removeAttribute('src');
		qrMessage.textContent = 'This text is too long to fit in a QR code.';
	}
}

qrInput.addEventListener('input', renderQr);
// Firefox restores textarea contents on reload without firing input, so the restored text needs an initial render.
renderQr();

const scanButton = document.getElementById('scan-button');
const scanVideo = document.getElementById('scan-video');
const scanCanvas = document.getElementById('scan-canvas');
const scanMessage = document.getElementById('scan-message');
const scanResult = document.getElementById('scan-result');

// Decoding a full-resolution frame is slow and buys nothing, so frames are downscaled first.
const MAX_SCAN_EDGE = 640;
const SCAN_START_LABEL = 'Scan with camera';
const SCAN_STOP_LABEL = 'Stop scanning';

let stream = null;
let frameHandle = 0;
// Covers the whole start-to-stop span, including the permission prompt, so only one stream and one frame loop can exist.
let scanActive = false;
// True only while getUserMedia is pending; the button is inert then so a second stream cannot start.
let scanPending = false;

function setScanState(state) {
	scanActive = state !== 'idle';
	scanPending = state === 'pending';
	scanButton.textContent = state === 'running' ? SCAN_STOP_LABEL : SCAN_START_LABEL;
	scanButton.disabled = state === 'pending';
}

function stopCamera() {
	if (frameHandle !== 0) {
		cancelAnimationFrame(frameHandle);
		frameHandle = 0;
	}
	if (stream !== null) {
		for (const track of stream.getTracks()) {
			track.stop();
		}
		stream = null;
	}
	scanVideo.srcObject = null;
	scanVideo.hidden = true;
	setScanState('idle');
}

function scanFrame() {
	frameHandle = 0;
	if (scanVideo.videoWidth === 0) {
		frameHandle = requestAnimationFrame(scanFrame);
		return;
	}
	let found = null;
	try {
		const scale = Math.min(1, MAX_SCAN_EDGE / Math.max(scanVideo.videoWidth, scanVideo.videoHeight));
		const width = Math.round(scanVideo.videoWidth * scale);
		const height = Math.round(scanVideo.videoHeight * scale);
		scanCanvas.width = width;
		scanCanvas.height = height;
		const context = scanCanvas.getContext('2d', { willReadFrequently: true });
		context.drawImage(scanVideo, 0, 0, width, height);
		const frame = context.getImageData(0, 0, width, height);
		found = jsQR(frame.data, width, height);
	} catch (error) {
		stopCamera();
		scanMessage.textContent = 'The camera frame could not be read. Try scanning again.';
		return;
	}
	if (found !== null) {
		stopCamera();
		scanResult.value = found.data;
		scanResult.hidden = false;
		scanMessage.textContent = '';
		return;
	}
	frameHandle = requestAnimationFrame(scanFrame);
}

function cameraErrorMessage(error) {
	if (error && error.name === 'NotAllowedError') {
		return 'Camera access was denied. Allow camera permission for this page and try again.';
	}
	if (error && error.name === 'NotFoundError') {
		return 'No camera was found on this device.';
	}
	return 'The camera could not be opened.';
}

async function startScan() {
	setScanState('pending');
	scanMessage.textContent = '';
	scanResult.hidden = true;
	scanResult.value = '';
	if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
		setScanState('idle');
		scanMessage.textContent = 'This browser cannot use the camera here. Open the page over https or http://localhost.';
		return;
	}
	try {
		stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
	} catch (error) {
		setScanState('idle');
		scanMessage.textContent = cameraErrorMessage(error);
		return;
	}
	scanVideo.srcObject = stream;
	scanVideo.hidden = false;
	try {
		await scanVideo.play();
	} catch (error) {
		stopCamera();
		scanMessage.textContent = 'The camera stream could not be started.';
		return;
	}
	setScanState('running');
	frameHandle = requestAnimationFrame(scanFrame);
}

function onScanButtonClick() {
	if (scanPending) {
		return;
	}
	if (scanActive) {
		stopCamera();
		return;
	}
	startScan();
}

scanButton.addEventListener('click', onScanButtonClick);
