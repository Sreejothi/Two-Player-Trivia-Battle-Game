let p1 = "", p2 = "";
let s1 = 0, s2 = 0;
let round = 1;
let questions = [];
let qIndex = 0;
let turn = 1;
let usedCats = [];
let categories = {};
let currentCategory = "";

const el = id => document.getElementById(id);
fetch("https://the-trivia-api.com/v2/categories")
  .then(r => r.json())
  .then(d => categories = d);

el("p1").oninput = el("p2").oninput = () => {
  const a = el("p1").value.trim();
  const b = el("p2").value.trim();

  if (!a || !b) {
    el("error").textContent = "";
    el("start").disabled = true;
  } else if (a === b) {
    el("error").textContent = "Player names must be unique";
    el("start").disabled = true;
  } else {
    el("error").textContent = "";
    el("start").disabled = false;
  }
};

el("start").onclick = () => {
  p1 = el("p1").value.trim();
  p2 = el("p2").value.trim();
  el("setup").classList.add("hide");
  showCategories();
};
function showCategories() {
  el("round-title").textContent = `Round ${round} - Select Category`;
  el("categories").classList.remove("hide");
  el("cat-list").innerHTML = "";

  Object.keys(categories)
    .filter(c => !usedCats.includes(c))
    .forEach(c => {
      const btn = document.createElement("button");
      btn.textContent = c;
      btn.onclick = () => startRound(c);
      el("cat-list").appendChild(btn);
    });
}
function startRound(cat) {
  currentCategory = cat;
  usedCats.push(cat);
  el("categories").classList.add("hide");

  const slug = categories[cat][0];
  const order = ["easy","easy","medium","medium","hard","hard"];

  Promise.all(order.map(d =>
    fetch(`https://the-trivia-api.com/v2/questions?categories=${slug}&difficulties=${d}&limit=1`)
      .then(r => r.json())
      .then(q => q[0])
  )).then(qs => {
    questions = qs;
    qIndex = 0;
    turn = 1;
    showQuestion();
  });
}
function showQuestion() {
  const q = questions[qIndex];

  el("question-screen").classList.remove("hide");
  el("summary").classList.add("hide");
  el("result").textContent = "";
  el("next").disabled = true;

  el("turn").textContent =
    `Round ${round} | ${turn === 1 ? p1 : p2}'s Turn`;

  el("difficulty").textContent =
    `Category: ${currentCategory} | Difficulty: ${q.difficulty}`;

  el("question").textContent = q.question.text;

  const opts = [q.correctAnswer, ...q.incorrectAnswers]
    .sort(() => Math.random() - 0.5);

  el("options").innerHTML = "";
  opts.forEach(o => {
    const b = document.createElement("button");
    b.textContent = o;
    b.onclick = () => checkAnswer(o, q.correctAnswer);
    el("options").appendChild(b);
  });

  el("scores").textContent = `${p1}: ${s1} | ${p2}: ${s2}`;
}

function checkAnswer(ans, correct) {
  [...el("options").children].forEach(b => b.disabled = true);

  if (ans === correct) {
    const pts = { easy:10, medium:15, hard:20 }[questions[qIndex].difficulty];
    turn === 1 ? s1 += pts : s2 += pts;
    el("result").textContent = "Correct!";
  } else {
    el("result").textContent = "Wrong!";
  }

  el("next").disabled = false;
}


el("next").onclick = () => {
  qIndex++;
  turn = turn === 1 ? 2 : 1;
  qIndex === 6 ? showSummary() : showQuestion();
};

function showSummary() {
  el("question-screen").classList.add("hide");
  el("summary").classList.remove("hide");
  el("sum-scores").textContent = `${p1}: ${s1} | ${p2}: ${s2}`;

  el("new-round").disabled =
    usedCats.length === Object.keys(categories).length;
}
el("new-round").onclick = () => {
  round++;
  showCategories();
};
el("end").onclick = () => {
  el("summary").classList.add("hide");
  el("final").classList.remove("hide");

  const result =
    s1 > s2 ? `${p1} Wins!` :
    s2 > s1 ? `${p2} Wins!` :
    "Draw!";

  el("final-text").textContent =
    `${p1}: ${s1} | ${p2}: ${s2} → ${result}`;
};
