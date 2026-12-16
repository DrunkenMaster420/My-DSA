const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, '../frontend')));

const DATA_FILE = path.join(__dirname, 'data/curriculum.json');
const PROGRESS_FILE = path.join(__dirname, 'data/user_progress.json');

const curriculum = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));

function loadProgress() {
  if (!fs.existsSync(PROGRESS_FILE)) {
    const initial = {
      solved: curriculum.questions.filter(q => q.done).map(q => q.id),
      review: [],
      notes: {},
      videos: {},
      submissions: []
    };
    fs.writeFileSync(PROGRESS_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
  return JSON.parse(fs.readFileSync(PROGRESS_FILE, 'utf8'));
}

function saveProgress(data) {
  fs.writeFileSync(PROGRESS_FILE, JSON.stringify(data, null, 2));
}

// GET all phases & 315 questions
app.get('/api/curriculum', (req, res) => {
  res.json(curriculum);
});

// GET single question by ID
app.get('/api/questions/:id', (req, res) => {
  const q = curriculum.questions.find(x => x.id === Number(req.params.id));
  if (!q) return res.status(404).json({ error: 'Question not found' });
  res.json(q);
});

// GET & PUT user progress, notes, and custom YouTube video embeds
app.get('/api/progress', (req, res) => {
  res.json(loadProgress());
});

app.put('/api/progress', (req, res) => {
  const current = loadProgress();
  const updated = { ...current, ...req.body, updatedAt: new Date().toISOString() };
  saveProgress(updated);
  res.json(updated);
});

// GET analytics summary
app.get('/api/analytics', (req, res) => {
  const prog = loadProgress();
  const solvedSet = new Set(prog.solved);
  const byPhase = curriculum.phases.map(p => {
    const qs = curriculum.questions.filter(q => q.phaseIndex === p.index);
    const done = qs.filter(q => solvedSet.has(q.id)).length;
    return { phase: p.short, solved: done, total: qs.length };
  });
  res.json({ totalSolved: solvedSet.size, totalQuestions: curriculum.questions.length, byPhase });
});

// POST sandboxed JS execution endpoint
app.post('/api/execute', (req, res) => {
  const { code, fnName, tests = [] } = req.body;
  try {
    const logs = [];
    const sandbox = { console: { log: (...a) => logs.push(a.join(' ')) } };
    vm.createContext(sandbox);
    vm.runInContext(code, sandbox, { timeout: 1500 });
    const fn = sandbox[fnName];
    if (typeof fn !== 'function') {
      return res.status(400).json({ error: `Function ${fnName} not found` });
    }
    const results = tests.map(tc => {
      const actual = fn(...JSON.parse(JSON.stringify(tc.args)));
      const pass = JSON.stringify(actual) === JSON.stringify(tc.expected);
      return { args: tc.args, expected: tc.expected, actual, pass };
    });
    res.json({ results, logs, allPassed: results.every(r => r.pass) });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`DSA Mastery 300+ Full-Stack Server running at http://localhost:${PORT}`);
});
