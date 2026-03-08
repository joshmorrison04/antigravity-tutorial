let defaultWorkTime = 25 * 60; // 25 minutes in seconds

let timeRemaining = defaultWorkTime;
let timerInterval = null;
let isRunning = false;

// DOM Elements
const timeDisplay = document.getElementById('time-display');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');
const circle = document.getElementById('progress-circle');
const timeInput = document.getElementById('time-input');

// Sound synthesis using Web Audio API
function playAlarmSound() {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // A5
    oscillator.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.5); // A4
    
    gainNode.gain.setValueAtTime(1, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
    
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.5);
}

// Circle Geometry Mathematics
const radius = circle.r.baseVal.value;
const circumference = radius * 2 * Math.PI;

// Apply initial SVG styles for the ring
circle.style.strokeDasharray = `${circumference} ${circumference}`;
circle.style.strokeDashoffset = 0;

/**
 * Format seconds into MM:SS
 */
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Update the text display
 */
function updateDisplay() {
    timeDisplay.textContent = formatTime(timeRemaining);
    // Also update document title so user can see time while tabbed out
    document.title = `${formatTime(timeRemaining)} - Focus`;
}

/**
 * Update the circular progress ring
 */
function updateProgress() {
    const percent = (timeRemaining / defaultWorkTime) * 100;
    // Calculate the offset. At 100%, offset is 0. At 0%, offset is circumference.
    const offset = circumference - (percent / 100) * circumference;
    circle.style.strokeDashoffset = offset;
}

/**
 * Start the timer
 */
function startTimer() {
    if (isRunning) return;
    
    isRunning = true;
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    
    // Resume linear transition for the ring
    circle.style.transition = 'stroke-dashoffset 1s linear';
    
    timerInterval = setInterval(() => {
        timeRemaining--;
        updateDisplay();
        updateProgress();
        
        if (timeRemaining <= 0) {
            completeTimer();
        }
    }, 1000);
}

/**
 * Pause the timer
 */
function pauseTimer() {
    if (!isRunning) return;
    
    clearInterval(timerInterval);
    isRunning = false;
    startBtn.disabled = false;
    pauseBtn.disabled = true;
}

/**
 * Reset the timer back to 25:00
 */
function resetTimer() {
    clearInterval(timerInterval);
    isRunning = false;
    timeRemaining = defaultWorkTime;
    
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    
    // Animate the reset smoothly rather than linearly waiting 1s
    circle.style.transition = 'stroke-dashoffset 0.5s ease-out';
    updateDisplay();
    updateProgress();
    document.title = "Pomodoro Focus";
}

/**
 * Handle timer completion
 */
function completeTimer() {
    clearInterval(timerInterval);
    isRunning = false;
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    
    playAlarmSound();
    
    // Play a gentle alert or simply notify the user
    setTimeout(() => {
        alert("Focus session complete! Time for a short break.");
        resetTimer();
    }, 100);
}

// Event Listeners
startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseTimer);
resetBtn.addEventListener('click', resetTimer);

timeInput.addEventListener('change', (e) => {
    let mins = parseInt(e.target.value, 10);
    if (isNaN(mins) || mins < 1) mins = 1;
    if (mins > 120) mins = 120;
    e.target.value = mins;
    
    defaultWorkTime = mins * 60;
    if (!isRunning) {
        timeRemaining = defaultWorkTime;
        updateDisplay();
        updateProgress();
    }
});

// Initial paint
updateDisplay();
updateProgress();
