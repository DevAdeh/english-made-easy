const EXAM_KEY = "eme-exam";
const BOOKMARK_KEY = "eme-bookmarks";
const STREAK_KEY = "eme-streak";

let currentList = [];
let currentIndex = 0;
let bookmarks = JSON.parse(localStorage.getItem(BOOKMARK_KEY) || "[]");

function populateTopics() {
  const topics = [...new Set(QUESTIONS.map(q => q.topic))];
  const select = document.getElementById("topicFilter");
  topics.forEach(t => {
    const opt = document.createElement("option");
    opt.value = t;
    opt.textContent = t;
    select.append(opt);
  });
}

function getFiltered() {
  const exam = document.getElementById("examFilter").value;
  const topic = document.getElementById("topicFilter").value;
  return QUESTIONS.filter(q =>
    (exam === "All" || q.exam === exam) &&
    (topic === "All" || q.topic === topic)
  );
}

function renderQuestion() {
  const q = currentList[currentIndex];
  if (!q) return;

  document.getElementById("quizMeta").textContent =
    `${q.exam} · ${q.topic} · Question ${currentIndex + 1} of ${currentList.length}`;
  document.getElementById("questionText").textContent = q.question;
  document.getElementById("feedback").textContent = "";
  document.getElementById("nextQuestion").hidden = true;

  const list = document.getElementById("optionsList");
  list.innerHTML = "";

  q.options.forEach((opt, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option-btn";
    btn.textContent = `${String.fromCharCode(65 + i)}. ${opt}`;
    btn.onclick = () => {
      const isCorrect = i === q.answer;
      document.getElementById("feedback").textContent =
        (isCorrect ? "✅ Correct! " : "❌ Wrong. ") + q.explanation;
      document.getElementById("feedback").className =
        isCorrect ? "feedback ok" : "feedback error";
      document.getElementById("nextQuestion").hidden = false;
      document.querySelectorAll(".option-btn").forEach(b => b.disabled = true);
      btn.classList.add(isCorrect ? "correct" : "wrong");
    };
    list.append(btn);
  });

  const bmBtn = document.getElementById("bookmarkBtn");
  bmBtn.textContent = bookmarks.includes(q.id) ? "Remove Bookmark" : "Bookmark";
}

function startQuiz(isMock = false) {
  let list = getFiltered();
  if (isMock) {
    list = [...list].sort(() => Math.random() - 0.5).slice(0, 10);
  }
  if (!list.length) {
    alert("No questions match this filter yet.");
    return;
  }
  currentList = list;
  currentIndex = 0;
  document.getElementById("quizArea").hidden = false;
  renderQuestion();
}

function renderBookmarks() {
  const box = document.getElementById("bookmarkList");
  const saved = QUESTIONS.filter(q => bookmarks.includes(q.id));
  box.innerHTML = saved.map(q => `<p><strong>${q.question}</strong><br><span class="muted">${q.exam} · ${q.topic}</span></p>`).join("") || "<p class='muted'>No bookmarks yet.</p>";
}

function updateStreak() {
  const today = new Date().toDateString();
  const data = JSON.parse(localStorage.getItem(STREAK_KEY) || '{"last":"","count":0}');
  if (data.last !== today) {
    data.count += 1;
    data.last = today;
    localStorage.setItem(STREAK_KEY, JSON.stringify(data));
  }
  document.getElementById("streakDisplay").textContent = `🔥 Streak: ${data.count} day(s)`;
}

document.getElementById("startPractice").onclick = () => startQuiz(false);
document.getElementById("startMock").onclick = () => startQuiz(true);
document.getElementById("nextQuestion").onclick = () => {
  currentIndex += 1;
  if (currentIndex >= currentList.length) {
    document.getElementById("feedback").textContent = "🎉 Practice complete!";
    return;
  }
  renderQuestion();
};
document.getElementById("bookmarkBtn").onclick = () => {
  const q = currentList[currentIndex];
  if (!q) return;
  if (bookmarks.includes(q.id)) {
    bookmarks = bookmarks.filter(id => id !== q.id);
  } else {
    bookmarks.push(q.id);
  }
  localStorage.setItem(BOOKMARK_KEY, JSON.stringify(bookmarks));
  renderQuestion();
  renderBookmarks();
};
document.getElementById("clearProgress").onclick = () => {
  if (confirm("Reset your bookmarks and streak?")) {
    localStorage.removeItem(BOOKMARK_KEY);
    localStorage.removeItem(STREAK_KEY);
    bookmarks = [];
    renderBookmarks();
    updateStreak();
  }
};

populateTopics();
renderBookmarks();
updateStreak();
