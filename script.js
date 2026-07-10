/**
 * Quiz Game Application - JavaScript
 * SkillCraft Technology - Task 3
 * Features: 15 questions, MC / multi-select / fill-blank,
 * per-question timer, validation, shuffle, scoring, review
 */

(function () {
  'use strict';

  // ─── Configuration ───────────────────────────────────────────
  const QUESTION_TIME_LIMIT = 60; // seconds per question
  const SCORE_CIRCLE_CIRCUMFERENCE = 2 * Math.PI * 54;

  const TYPE_LABELS = {
    multiple: 'Multiple Choice',
    multiselect: 'Multi-Select',
    fillblank: 'Fill in the Blank'
  };

  // ─── Question Bank (15 questions) ────────────────────────────
  const QUESTION_BANK = [
    {
      id: 1,
      type: 'multiple',
      question: 'What does HTML stand for?',
      options: [
        'Hyper Text Markup Language',
        'High Tech Modern Language',
        'Hyper Transfer Markup Language',
        'Home Tool Markup Language'
      ],
      correct: 0
    },
    {
      id: 2,
      type: 'multiple',
      question: 'Which HTML tag is used to create a hyperlink?',
      options: ['<link>', '<a>', '<href>', '<url>'],
      correct: 1
    },
    {
      id: 3,
      type: 'multiple',
      question: 'What is the correct CSS syntax to make all paragraph text red?',
      options: [
        'p {color: red;}',
        'p {text-color: red;}',
        '#p {color: red;}',
        'paragraph {color: red;}'
      ],
      correct: 0
    },
    {
      id: 4,
      type: 'multiselect',
      question: 'Which of the following are valid HTML5 semantic elements?',
      options: ['<header>', '<div>', '<article>', '<span>', '<footer>', '<section>'],
      correct: [0, 2, 4, 5]
    },
    {
      id: 5,
      type: 'fillblank',
      question: 'The CSS property used to change the background color is _______.',
      correct: ['background-color', 'background color', 'backgroundcolor']
    },
    {
      id: 6,
      type: 'multiple',
      question: 'Which JavaScript method is used to select an element by its ID?',
      options: [
        'document.querySelector()',
        'document.getElementById()',
        'document.getElementsByClassName()',
        'document.findElement()'
      ],
      correct: 1
    },
    {
      id: 7,
      type: 'multiselect',
      question: 'Which of the following are JavaScript data types?',
      options: ['String', 'Character', 'Boolean', 'Float', 'Number', 'Symbol'],
      correct: [0, 2, 4, 5]
    },
    {
      id: 8,
      type: 'fillblank',
      question: 'In CSS, the box model consists of content, padding, border, and _______.',
      correct: ['margin']
    },
    {
      id: 9,
      type: 'multiple',
      question: 'What does CSS stand for?',
      options: [
        'Creative Style Sheets',
        'Cascading Style Sheets',
        'Computer Style Sheets',
        'Colorful Style Sheets'
      ],
      correct: 1
    },
    {
      id: 10,
      type: 'multiple',
      question: 'Which property is used to make a flex container?',
      options: ['display: flexbox;', 'display: flex;', 'flex: container;', 'layout: flex;'],
      correct: 1
    },
    {
      id: 11,
      type: 'multiselect',
      question: 'Which CSS units are relative (not absolute)?',
      options: ['px', 'em', 'rem', 'cm', '%', 'pt'],
      correct: [1, 2, 4]
    },
    {
      id: 12,
      type: 'fillblank',
      question: 'The JavaScript keyword used to declare a constant variable is _______.',
      correct: ['const']
    },
    {
      id: 13,
      type: 'multiple',
      question: 'Which HTTP method is typically used to submit form data?',
      options: ['GET', 'POST', 'PUT', 'DELETE'],
      correct: 1
    },
    {
      id: 14,
      type: 'multiselect',
      question: 'Which of the following are valid ways to add JavaScript to an HTML page?',
      options: [
        'Inline script tag',
        'External .js file',
        'CSS @import',
        'Event handler attribute',
        'HTML comment tag'
      ],
      correct: [0, 1, 3]
    },
    {
      id: 15,
      type: 'fillblank',
      question: 'The HTML attribute that provides alternative text for images is _______.',
      correct: ['alt']
    }
  ];

  // ─── DOM References ──────────────────────────────────────────
  const dom = {
    startScreen: document.getElementById('start-screen'),
    quizScreen: document.getElementById('quiz-screen'),
    resultsScreen: document.getElementById('results-screen'),
    reviewScreen: document.getElementById('review-screen'),
    btnStartQuiz: document.getElementById('btn-start-quiz'),
    btnPrev: document.getElementById('btn-prev'),
    btnNext: document.getElementById('btn-next'),
    btnRestart: document.getElementById('btn-restart'),
    btnReview: document.getElementById('btn-review'),
    btnBackResults: document.getElementById('btn-back-results'),
    questionCounter: document.getElementById('question-counter'),
    questionTimerText: document.getElementById('question-timer-text'),
    questionTimerEl: document.getElementById('question-timer'),
    totalTimerText: document.getElementById('total-timer-text'),
    progressBar: document.getElementById('progress-bar'),
    progressFill: document.getElementById('progress-fill'),
    questionType: document.getElementById('question-type'),
    questionText: document.getElementById('question-text'),
    questionCard: document.getElementById('question-card'),
    answersContainer: document.getElementById('answers-container'),
    multiSelectHint: document.getElementById('multi-select-hint'),
    validationMessage: document.getElementById('validation-message'),
    scoreValue: document.getElementById('score-value'),
    totalQuestions: document.getElementById('total-questions'),
    scorePercentage: document.getElementById('score-percentage'),
    scoreMessage: document.getElementById('score-message'),
    correctCount: document.getElementById('correct-count'),
    incorrectCount: document.getElementById('incorrect-count'),
    timeTaken: document.getElementById('time-taken'),
    resultsIcon: document.getElementById('results-icon'),
    scoreCircle: document.getElementById('score-circle'),
    reviewList: document.getElementById('review-list')
  };

  // ─── Quiz State ────────────────────────────────────────────────
  let activeQuestions = [];
  let currentQuestion = 0;
  let userAnswers = [];
  let questionTimeRemaining = QUESTION_TIME_LIMIT;
  let elapsedSeconds = 0;
  let questionTimerId = null;
  let totalTimerId = null;

  // ─── Utilities ─────────────────────────────────────────────────
  function escapeHtml(text) {
    const el = document.createElement('span');
    el.textContent = String(text);
    return el.innerHTML;
  }

  function shuffleArray(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function showScreen(screen) {
    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    screen.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function clearTimers() {
    if (questionTimerId) {
      clearInterval(questionTimerId);
      questionTimerId = null;
    }
    if (totalTimerId) {
      clearInterval(totalTimerId);
      totalTimerId = null;
    }
  }

  // ─── Answer Validation & Scoring ───────────────────────────────
  function isAnswerProvided(question, answer) {
    if (answer === null || answer === undefined) return false;

    if (question.type === 'multiple') {
      return typeof answer === 'number';
    }

    if (question.type === 'multiselect') {
      return Array.isArray(answer) && answer.length > 0;
    }

    if (question.type === 'fillblank') {
      return typeof answer === 'string' && answer.trim().length > 0;
    }

    return false;
  }

  function isAnswerCorrect(question, answer) {
    if (!isAnswerProvided(question, answer)) return false;

    if (question.type === 'multiple') {
      return answer === question.correct;
    }

    if (question.type === 'multiselect') {
      const sortedAnswer = [...answer].sort((a, b) => a - b);
      const sortedCorrect = [...question.correct].sort((a, b) => a - b);
      return (
        sortedAnswer.length === sortedCorrect.length &&
        sortedAnswer.every((val, i) => val === sortedCorrect[i])
      );
    }

    if (question.type === 'fillblank') {
      const normalized = answer.toLowerCase().trim();
      return question.correct.some((c) => c.toLowerCase() === normalized);
    }

    return false;
  }

  function calculateScore() {
    let correct = 0;
    activeQuestions.forEach((q, index) => {
      if (isAnswerCorrect(q, userAnswers[index])) correct++;
    });
    return correct;
  }

  function getAnswerDisplayText(question, answer) {
    if (!isAnswerProvided(question, answer)) return 'Not answered';

    if (question.type === 'multiple') {
      return question.options[answer];
    }

    if (question.type === 'multiselect') {
      return answer.map((i) => question.options[i]).join(', ');
    }

    return answer.trim();
  }

  function getCorrectDisplayText(question) {
    if (question.type === 'multiple') {
      return question.options[question.correct];
    }
    if (question.type === 'multiselect') {
      return question.correct.map((i) => question.options[i]).join(', ');
    }
    return question.correct[0];
  }

  // ─── Timer Management ──────────────────────────────────────────
  function updateQuestionTimerUI() {
    dom.questionTimerText.textContent = formatTime(questionTimeRemaining);

    dom.questionTimerEl.classList.remove('warning', 'danger');
    if (questionTimeRemaining <= 10) {
      dom.questionTimerEl.classList.add('danger');
    } else if (questionTimeRemaining <= 20) {
      dom.questionTimerEl.classList.add('warning');
    }
  }

  function startQuestionTimer() {
    if (questionTimerId) clearInterval(questionTimerId);

    questionTimeRemaining = QUESTION_TIME_LIMIT;
    updateQuestionTimerUI();

    questionTimerId = setInterval(() => {
      questionTimeRemaining--;

      if (questionTimeRemaining <= 0) {
        questionTimeRemaining = 0;
        updateQuestionTimerUI();
        clearInterval(questionTimerId);
        questionTimerId = null;
        handleQuestionTimeout();
        return;
      }

      updateQuestionTimerUI();
    }, 1000);
  }

  function startTotalTimer() {
    elapsedSeconds = 0;
    dom.totalTimerText.textContent = formatTime(elapsedSeconds);

    if (totalTimerId) clearInterval(totalTimerId);

    totalTimerId = setInterval(() => {
      elapsedSeconds++;
      dom.totalTimerText.textContent = formatTime(elapsedSeconds);
    }, 1000);
  }

  function handleQuestionTimeout() {
    hideValidation();

    if (currentQuestion < activeQuestions.length - 1) {
      currentQuestion++;
      renderQuestion();
    } else {
      finishQuiz();
    }
  }

  // ─── UI Helpers ────────────────────────────────────────────────
  function hideValidation() {
    dom.validationMessage.textContent = '';
    dom.validationMessage.classList.remove('visible');
    dom.questionCard.classList.remove('shake');
  }

  function showValidation(message) {
    dom.validationMessage.textContent = message;
    dom.validationMessage.classList.add('visible');
    dom.questionCard.classList.add('shake');
    dom.validationMessage.focus?.();
  }

  function updateProgress() {
    const progress = Math.round(((currentQuestion + 1) / activeQuestions.length) * 100);
    dom.progressFill.style.width = `${progress}%`;
    dom.progressBar.setAttribute('aria-valuenow', String(progress));
  }

  // ─── Render Question ───────────────────────────────────────────
  function renderMultipleChoice(question, savedAnswer) {
    question.options.forEach((option, index) => {
      const optionEl = document.createElement('div');
      optionEl.className = 'answer-option';
      if (savedAnswer === index) optionEl.classList.add('selected');

      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'answer';
      input.id = `opt-${index}`;
      input.value = String(index);
      input.checked = savedAnswer === index;

      const label = document.createElement('label');
      label.htmlFor = `opt-${index}`;
      label.textContent = option;

      const selectOption = () => {
        userAnswers[currentQuestion] = index;
        dom.answersContainer.querySelectorAll('.answer-option').forEach((el) => {
          el.classList.remove('selected');
        });
        optionEl.classList.add('selected');
        input.checked = true;
        hideValidation();
      };

      optionEl.addEventListener('click', selectOption);
      input.addEventListener('change', selectOption);

      optionEl.append(input, label);
      dom.answersContainer.appendChild(optionEl);
    });
  }

  function renderMultiSelect(question, savedAnswer) {
    dom.multiSelectHint.classList.add('visible');
    const saved = Array.isArray(savedAnswer) ? savedAnswer : [];

    question.options.forEach((option, index) => {
      const optionEl = document.createElement('div');
      optionEl.className = 'answer-option';
      if (saved.includes(index)) optionEl.classList.add('selected');

      const input = document.createElement('input');
      input.type = 'checkbox';
      input.id = `opt-${index}`;
      input.value = String(index);
      input.checked = saved.includes(index);

      const label = document.createElement('label');
      label.htmlFor = `opt-${index}`;
      label.textContent = option;

      const updateSelection = (checked) => {
        if (!Array.isArray(userAnswers[currentQuestion])) {
          userAnswers[currentQuestion] = [];
        }

        if (checked) {
          if (!userAnswers[currentQuestion].includes(index)) {
            userAnswers[currentQuestion].push(index);
          }
        } else {
          userAnswers[currentQuestion] = userAnswers[currentQuestion].filter((i) => i !== index);
        }

        optionEl.classList.toggle('selected', checked);
        hideValidation();
      };

      input.addEventListener('change', () => updateSelection(input.checked));

      optionEl.append(input, label);
      dom.answersContainer.appendChild(optionEl);
    });
  }

  function renderFillBlank(savedAnswer) {
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'fill-blank-input';
    input.placeholder = 'Type your answer here...';
    input.value = savedAnswer || '';
    input.autocomplete = 'off';
    input.spellcheck = false;

    input.addEventListener('input', () => {
      userAnswers[currentQuestion] = input.value.trim();
      hideValidation();
    });

    dom.answersContainer.appendChild(input);
    requestAnimationFrame(() => input.focus());
  }

  function renderQuestion() {
    const question = activeQuestions[currentQuestion];

    dom.questionCounter.textContent = `Question ${currentQuestion + 1} of ${activeQuestions.length}`;
    updateProgress();

    dom.questionType.textContent = TYPE_LABELS[question.type];
    dom.questionText.textContent = question.question;

    dom.answersContainer.innerHTML = '';
    dom.multiSelectHint.classList.remove('visible');
    hideValidation();

    dom.questionCard.classList.remove('enter');
    void dom.questionCard.offsetWidth;
    dom.questionCard.classList.add('enter');

    const savedAnswer = userAnswers[currentQuestion];

    if (question.type === 'multiple') {
      renderMultipleChoice(question, savedAnswer);
    } else if (question.type === 'multiselect') {
      renderMultiSelect(question, savedAnswer);
    } else if (question.type === 'fillblank') {
      renderFillBlank(savedAnswer);
    }

    dom.btnPrev.disabled = currentQuestion === 0;
    dom.btnNext.textContent = currentQuestion === activeQuestions.length - 1 ? 'Finish' : 'Next';

    startQuestionTimer();
  }

  // ─── Navigation ────────────────────────────────────────────────
  function validateCurrentAnswer() {
    const question = activeQuestions[currentQuestion];
    if (!isAnswerProvided(question, userAnswers[currentQuestion])) {
      const hints = {
        multiple: 'Please select an answer before continuing.',
        multiselect: 'Please select at least one option before continuing.',
        fillblank: 'Please enter your answer before continuing.'
      };
      showValidation(hints[question.type]);
      return false;
    }
    return true;
  }

  function goToNextQuestion() {
    if (!validateCurrentAnswer()) return;

    if (currentQuestion < activeQuestions.length - 1) {
      currentQuestion++;
      renderQuestion();
    } else {
      finishQuiz();
    }
  }

  function goToPreviousQuestion() {
    if (currentQuestion > 0) {
      currentQuestion--;
      renderQuestion();
    }
  }

  // ─── Quiz Lifecycle ──────────────────────────────────────────────
  function startQuiz() {
    clearTimers();
    hideValidation();

    activeQuestions = shuffleArray(QUESTION_BANK);
    currentQuestion = 0;
    userAnswers = new Array(activeQuestions.length).fill(null);

    dom.totalQuestions.textContent = String(activeQuestions.length);
    dom.scoreCircle.style.strokeDashoffset = String(SCORE_CIRCLE_CIRCUMFERENCE);
    dom.resultsIcon.classList.remove('low-score');

    showScreen(dom.quizScreen);
    startTotalTimer();
    renderQuestion();
  }

  function finishQuiz() {
    clearTimers();

    const score = calculateScore();
    const total = activeQuestions.length;
    const wrong = total - score;
    const percentage = Math.round((score / total) * 100);

    dom.scoreValue.textContent = String(score);
    dom.scorePercentage.textContent = `${percentage}%`;
    dom.correctCount.textContent = String(score);
    dom.incorrectCount.textContent = String(wrong);
    dom.timeTaken.textContent = formatTime(elapsedSeconds);

    let message = 'Keep practicing! Review the material and try again.';
    if (percentage >= 90) message = 'Outstanding! You are a web development expert!';
    else if (percentage >= 70) message = 'Great job! You have solid knowledge.';
    else if (percentage >= 50) message = 'Good effort! There is room to improve.';
    dom.scoreMessage.textContent = message;

    dom.resultsIcon.classList.toggle('low-score', percentage < 50);

    requestAnimationFrame(() => {
      dom.scoreCircle.style.strokeDashoffset = String(
        SCORE_CIRCLE_CIRCUMFERENCE - (score / total) * SCORE_CIRCLE_CIRCUMFERENCE
      );
    });

    showScreen(dom.resultsScreen);
  }

  function resetQuiz() {
    clearTimers();
    activeQuestions = [];
    currentQuestion = 0;
    userAnswers = [];
    questionTimeRemaining = QUESTION_TIME_LIMIT;
    elapsedSeconds = 0;

    dom.questionTimerText.textContent = formatTime(QUESTION_TIME_LIMIT);
    dom.totalTimerText.textContent = formatTime(0);
    dom.progressFill.style.width = '0%';
    dom.progressBar.setAttribute('aria-valuenow', '0');
    dom.scoreValue.textContent = '0';
    dom.scorePercentage.textContent = '0%';
    dom.scoreMessage.textContent = '';
    dom.correctCount.textContent = '0';
    dom.incorrectCount.textContent = '0';
    dom.timeTaken.textContent = '0:00';
    dom.scoreCircle.style.strokeDashoffset = String(SCORE_CIRCLE_CIRCUMFERENCE);
    dom.resultsIcon.classList.remove('low-score');
    dom.reviewList.innerHTML = '';
    dom.answersContainer.innerHTML = '';
    hideValidation();

    dom.questionTimerEl.classList.remove('warning', 'danger');

    showScreen(dom.startScreen);
  }

  function showReview() {
    dom.reviewList.innerHTML = '';

    activeQuestions.forEach((question, index) => {
      const correct = isAnswerCorrect(question, userAnswers[index]);
      const item = document.createElement('article');
      item.className = `review-item ${correct ? 'correct' : 'incorrect'}`;

      const yourAnswer = getAnswerDisplayText(question, userAnswers[index]);
      const correctAnswer = getCorrectDisplayText(question);

      item.innerHTML = `
        <span class="review-status ${correct ? 'correct' : 'incorrect'}">${correct ? 'Correct' : 'Wrong'}</span>
        <p class="review-question">Q${index + 1}: ${escapeHtml(question.question)}</p>
        <div class="review-answers">
          <p>Your answer: <span class="your-answer">${escapeHtml(yourAnswer)}</span></p>
          ${correct ? '' : `<p>Correct answer: <span class="correct-answer">${escapeHtml(correctAnswer)}</span></p>`}
        </div>
      `;

      dom.reviewList.appendChild(item);
    });

    showScreen(dom.reviewScreen);
  }

  // ─── Event Listeners ───────────────────────────────────────────
  dom.btnStartQuiz.addEventListener('click', startQuiz);
  dom.btnPrev.addEventListener('click', goToPreviousQuestion);
  dom.btnNext.addEventListener('click', goToNextQuestion);
  dom.btnRestart.addEventListener('click', resetQuiz);
  dom.btnReview.addEventListener('click', showReview);
  dom.btnBackResults.addEventListener('click', () => showScreen(dom.resultsScreen));
})();
