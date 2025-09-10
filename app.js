class TypingTest {
  constructor() {
    this.targetText = "";
    this.timer = null;
    this.timeLeft = 0;
    this.totalTime = 0;
    this.started = false;
    this.finished = false;

    this.elements = {
      keysInput: document.getElementById("keysInput"),
      duration: document.getElementById("duration"),
      expectedWpm: document.getElementById("expectedWpm"),
      style: document.getElementById("style"),
      generateBtn: document.getElementById("generateBtn"),
      targetText: document.getElementById("targetText"),
      inputBox: document.getElementById("inputBox"),
      timeDisplay: document.getElementById("timeDisplay"),
      timerBg: document.getElementById("timerBg"),
      grossWpm: document.getElementById("grossWpm"),
      netWpm: document.getElementById("netWpm"),
      accuracy: document.getElementById("accuracy"),
      errors: document.getElementById("errors"),
      progressFill: document.getElementById("progressFill"),
      resultsModal: document.getElementById("resultsModal"),
    };

    this.initializeEvents();
  }

  initializeEvents() {
    this.elements.generateBtn.addEventListener("click", () => this.generate());
    this.elements.inputBox.addEventListener("input", () => this.handleInput());
    this.elements.inputBox.addEventListener("keydown", (e) =>
      this.handleKeydown(e)
    );

    // Reset input
    this.elements.inputBox.value = "";
  }

  formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  }

  generateText(chars, targetLength, style) {
    if (!chars) return "";

    if (style === "words") {
      return this.generateWords(chars, targetLength);
    } else {
      return this.generateRandom(chars, targetLength);
    }
  }

  generateRandom(chars, targetLength) {
    const result = [];
    for (let i = 0; i < targetLength; i++) {
      if (i > 0 && i % 6 === 0 && Math.random() < 0.8) {
        result.push(" ");
      } else {
        result.push(chars[Math.floor(Math.random() * chars.length)]);
      }
    }
    return result.join("").trim();
  }

  generateWords(chars, targetLength) {
    const vowels = "aeiou";
    const availableVowels = chars
      .split("")
      .filter((c) => vowels.includes(c.toLowerCase()));
    const consonants = chars
      .split("")
      .filter((c) => !vowels.includes(c.toLowerCase()));

    if (availableVowels.length === 0) {
      return this.generateRandom(chars, targetLength);
    }

    const words = [];
    let currentLength = 0;

    while (currentLength < targetLength) {
      const wordLength = Math.floor(Math.random() * 4) + 2;
      let word = "";

      for (let i = 0; i < wordLength; i++) {
        if (i % 2 === 0 && consonants.length > 0) {
          word += consonants[Math.floor(Math.random() * consonants.length)];
        } else {
          word +=
            availableVowels[Math.floor(Math.random() * availableVowels.length)];
        }
      }

      if (currentLength + word.length + 1 <= targetLength) {
        words.push(word);
        currentLength += word.length + 1;
      } else {
        break;
      }
    }

    return words.join(" ");
  }

  generate() {
    const chars = [...new Set(this.elements.keysInput.value.split(""))].join(
      ""
    );
    if (!chars) {
      alert("Please enter at least one character to practice.");
      return;
    }

    const duration = parseInt(this.elements.duration.value) || 60;
    const wpm = Math.max(
      10,
      Math.min(200, parseInt(this.elements.expectedWpm.value) || 40)
    );
    const targetLength = Math.max(50, Math.round(duration * (wpm / 60) * 5));

    this.targetText = this.generateText(
      chars,
      targetLength,
      this.elements.style.value
    );
    this.totalTime = duration;
    this.timeLeft = duration;
    this.started = false;
    this.finished = false;

    this.elements.inputBox.value = "";
    this.elements.inputBox.disabled = false;
    this.updateDisplay();
    this.updateTimer();

    // Focus input for immediate typing
    setTimeout(() => this.elements.inputBox.focus(), 100);
  }

  handleInput() {
    if (!this.targetText) {
      alert("Please generate a test first.");
      this.elements.inputBox.value = "";
      return;
    }

    if (!this.started && this.elements.inputBox.value.length > 0) {
      this.start();
    }

    if (this.started && !this.finished) {
      this.updateStats();
    }
  }

  handleKeydown(e) {
    if (this.finished) {
      e.preventDefault();
      return;
    }
  }

  start() {
    if (this.started) return;

    this.started = true;
    this.timer = setInterval(() => {
      this.timeLeft--;
      this.updateTimer();
      this.updateStats();

      if (this.timeLeft <= 0) {
        this.finish();
      }
    }, 1000);
  }

  updateTimer() {
    this.elements.timeDisplay.textContent = this.formatTime(this.timeLeft);

    if (this.totalTime > 0) {
      const progress = (this.totalTime - this.timeLeft) / this.totalTime;
      const degrees = progress * 360;
      this.elements.timerBg.style.background = `conic-gradient(var(--accent-primary) ${degrees}deg, var(--bg-secondary) ${degrees}deg)`;
    }
  }

  updateStats() {
    const typed = this.elements.inputBox.value;
    const progress = typed.length / this.targetText.length;
    this.elements.progressFill.style.width = `${Math.min(
      100,
      progress * 100
    )}%`;

    if (this.timeLeft === this.totalTime) return;

    const elapsed = Math.max(1, this.totalTime - this.timeLeft);
    const minutes = elapsed / 60;

    let correct = 0;
    let incorrect = 0;

    for (let i = 0; i < typed.length; i++) {
      if (i < this.targetText.length) {
        if (typed[i] === this.targetText[i]) {
          correct++;
        } else {
          incorrect++;
        }
      } else {
        incorrect++;
      }
    }

    const grossWpm = Math.round(typed.length / 5 / minutes);
    const netWpm = Math.max(0, Math.round(grossWpm - incorrect / minutes));
    const accuracy =
      typed.length === 0 ? 0 : Math.round((correct / typed.length) * 100);

    this.elements.grossWpm.textContent = grossWpm;
    this.elements.netWpm.textContent = netWpm;
    this.elements.accuracy.textContent = accuracy + "%";
    this.elements.errors.textContent = incorrect;

    this.updateDisplay();
  }

  updateDisplay() {
    const typed = this.elements.inputBox.value;
    const chars = this.targetText.split("");

    const rendered = chars
      .map((char, i) => {
        const classes = [];
        if (i < typed.length) {
          classes.push(typed[i] === char ? "correct" : "incorrect");
        }
        if (i === typed.length) {
          classes.push("current");
        }

        const displayChar =
          char === " "
            ? "&nbsp;"
            : char.replace(/[<>&"']/g, (m) => {
                const entities = {
                  "<": "&lt;",
                  ">": "&gt;",
                  "&": "&amp;",
                  '"': "&quot;",
                  "'": "&#39;",
                };
                return entities[m];
              });

        return `<span class="${classes.join(" ")}">${displayChar}</span>`;
      })
      .join("");

    this.elements.targetText.innerHTML = rendered;
  }

  finish() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }

    this.finished = true;
    this.elements.inputBox.disabled = true;

    this.showResults();
  }

  showResults() {
    const typed = this.elements.inputBox.value;
    let correct = 0;
    let incorrect = 0;

    for (let i = 0; i < typed.length; i++) {
      if (i < this.targetText.length) {
        if (typed[i] === this.targetText[i]) {
          correct++;
        } else {
          incorrect++;
        }
      } else {
        incorrect++;
      }
    }

    const minutes = this.totalTime / 60;
    const grossWpm = Math.round(typed.length / 5 / minutes);
    const netWpm = Math.max(0, Math.round(grossWpm - incorrect / minutes));
    const accuracy =
      typed.length === 0 ? 0 : Math.round((correct / typed.length) * 100);

    const resultsGrid = document.getElementById("resultsGrid");
    resultsGrid.innerHTML = `
          <div class="result-item">
            <div class="result-value">${grossWpm}</div>
            <div class="result-label">Gross WPM</div>
          </div>
          <div class="result-item">
            <div class="result-value">${netWpm}</div>
            <div class="result-label">Net WPM</div>
          </div>
          <div class="result-item">
            <div class="result-value">${accuracy}%</div>
            <div class="result-label">Accuracy</div>
          </div>
          <div class="result-item">
            <div class="result-value">${incorrect}</div>
            <div class="result-label">Errors</div>
          </div>
        `;

    this.elements.resultsModal.classList.add("active");
  }
}

function resetTest() {
  document.getElementById("resultsModal").classList.remove("active");
  location.reload();
}

// Initialize the app
document.addEventListener("DOMContentLoaded", () => {
  new TypingTest();
});
