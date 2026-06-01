const audio = document.getElementById("audio");
const lines = document.querySelectorAll("#lyrics p");

/* Custom Player Elements */
const playBtn = document.getElementById("play-pause-btn");
const seekBar = document.getElementById("seek-bar");
const timeDisplay = document.getElementById("time-display");
const muteBtn = document.getElementById("mute-btn");
const volumeBar = document.getElementById("volume-bar");
const speedSelect = document.getElementById("speed-select");

let currentLine = -1;

/* Format time in M:SS */
function formatTime(seconds) {
    if (isNaN(seconds)) return "0:00";
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
}

/* Set duration on metadata load */
audio.addEventListener("loadedmetadata", () => {
    seekBar.max = audio.duration;
    updateTimeDisplay();
});

/* Play / Pause Toggle */
playBtn.addEventListener("click", () => {
    if (audio.paused) {
        audio.play();
        playBtn.textContent = "⏸";
    } else {
        audio.pause();
        playBtn.textContent = "▶";
    }
});

/* Reset button when audio ends */
audio.addEventListener("ended", () => {
    playBtn.textContent = "▶";
});

/* Seek functionality */
seekBar.addEventListener("input", () => {
    audio.currentTime = seekBar.value;
});

/* Volume functionality */
volumeBar.addEventListener("input", () => {
    audio.volume = volumeBar.value;
    updateMuteIcon();
});

/* Mute Toggle */
muteBtn.addEventListener("click", () => {
    audio.muted = !audio.muted;
    updateMuteIcon();
    volumeBar.value = audio.muted ? 0 : (audio.volume || 1);
});

function updateMuteIcon() {
    if (audio.muted || audio.volume === 0) {
        muteBtn.textContent = "🔇";
    } else if (audio.volume < 0.5) {
        muteBtn.textContent = "🔉";
    } else {
        muteBtn.textContent = "🔊";
    }
}

/* Speed functionality */
speedSelect.addEventListener("change", () => {
    audio.playbackRate = parseFloat(speedSelect.value);
});

function updateTimeDisplay() {
    timeDisplay.textContent = `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`;
}

/* Convert text to spans for word-by-word highlighting */
lines.forEach(line => {
    const words = line.textContent.trim().split(" ");
    line.innerHTML = "";
    words.forEach(word => {
        const span = document.createElement("span");
        span.className = "word";
        span.textContent = word + " ";
        line.appendChild(span);
    });
});

/* Jump to time on click */
lines.forEach(line => {
    line.addEventListener("click", () => {
        audio.currentTime = parseFloat(line.dataset.time);
        audio.play();
        playBtn.textContent = "⏸";
    });
});

function updateLyrics() {
    const time = audio.currentTime;
    seekBar.value = time;
    updateTimeDisplay();

    for (let i = 0; i < lines.length; i++) {
        const start = parseFloat(lines[i].dataset.time);
        const next = i < lines.length - 1 ? parseFloat(lines[i + 1].dataset.time) : audio.duration;

        if (time >= start && time < next) {
            if (currentLine !== i) {
                lines.forEach((l, index) => {
                    l.classList.remove("past", "active-line", "future");
                    const words = l.querySelectorAll(".word");
                    words.forEach(w => w.classList.remove("active-word", "past-word"));

                    if (index < i) {
                        l.classList.add("past");
                        words.forEach(w => w.classList.add("past-word"));
                    } else if (index === i) {
                        l.classList.add("active-line");
                    } else {
                        l.classList.add("future");
                    }
                });
                currentLine = i;
                lines[i].scrollIntoView({ behavior: "smooth", block: "center" });
            }

            const words = lines[i].querySelectorAll(".word");
            const duration = next - start;
            const perWord = duration / words.length;
            const elapsed = time - start;

            words.forEach((word, index) => {
                if (elapsed >= (index + 1) * perWord) {
                    word.classList.add("past-word");
                    word.classList.remove("active-word");
                } else if (elapsed >= index * perWord) {
                    word.classList.add("active-word");
                } else {
                    word.classList.remove("active-word");
                }
            });
            break;
        }
    }
}

audio.addEventListener("timeupdate", updateLyrics);
audio.addEventListener("seeked", updateLyrics);