const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;


app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));


let resultsDB = [];
let testsDB = {};


try {
  if (fs.existsSync('tests.json')) {
    const testsData = fs.readFileSync('tests.json', 'utf8');
    testsDB = JSON.parse(testsData);
  }
} catch (error) {
  console.log('Файл тестов не найден, будет создан новый');
}


function saveTestsToFile() {
  fs.writeFileSync('tests.json', JSON.stringify(testsDB, null, 2));
}


function saveResultsToFile() {
  fs.writeFileSync('results.json', JSON.stringify(resultsDB, null, 2));
}


try {
  if (fs.existsSync('results.json')) {
    const resultsData = fs.readFileSync('results.json', 'utf8');
    resultsDB = JSON.parse(resultsData);
  }
} catch (error) {
  console.log('Файл результатов не найден, будет создан новый');
}

app.get('/api/tests', (req, res) => {
  res.json(testsDB);
});


app.get('/api/tests/:class/:subject', (req, res) => {
  const { class: classNum, subject } = req.params;
  
  if (testsDB[classNum] && testsDB[classNum][subject]) {
    res.json(testsDB[classNum][subject]);
  } else {
    res.status(404).json({ error: 'Тест не найден' });
  }
});


app.post('/api/tests/:class/:subject', (req, res) => {
  const { class: classNum, subject } = req.params;
  const testData = req.body;
  
  if (!testsDB[classNum]) {
    testsDB[classNum] = {};
  }
  
  testsDB[classNum][subject] = testData;
  saveTestsToFile();
  
  res.json({ message: 'Тест успешно добавлен', test: testData });
});


app.post('/api/results', (req, res) => {
  const result = req.body;
  
  
  result.timestamp = new Date().toISOString();
  result.id = Date.now().toString();
  
  resultsDB.push(result);
  saveResultsToFile();
  
  res.json({ 
    message: 'Результаты сохранены', 
    id: result.id,
    score: result.score
  });
});


app.get('/api/results', (req, res) => {
  res.json(resultsDB);
});


app.get('/api/results/student/:name', (req, res) => {
  const studentName = req.params.name;
  const studentResults = resultsDB.filter(result => 
    result.studentName.toLowerCase().includes(studentName.toLowerCase())
  );
  
  res.json(studentResults);
});


app.get('/api/results/:class/:subject', (req, res) => {
  const { class: classNum, subject } = req.params;
  const filteredResults = resultsDB.filter(result => 
    result.class === classNum && result.subject === subject
  );
  
  res.json(filteredResults);
});


app.get('/api/stats', (req, res) => {
  const stats = {
    totalTests: resultsDB.length,
    averageScore: resultsDB.length > 0 ? 
      resultsDB.reduce((sum, result) => sum + result.score, 0) / resultsDB.length : 0,
    byClass: {},
    bySubject: {}
  };
  
  
  resultsDB.forEach(result => {
    if (!stats.byClass[result.class]) {
      stats.byClass[result.class] = { count: 0, totalScore: 0 };
    }
    stats.byClass[result.class].count++;
    stats.byClass[result.class].totalScore += result.score;
  });
  

  resultsDB.forEach(result => {
    if (!stats.bySubject[result.subject]) {
      stats.bySubject[result.subject] = { count: 0, totalScore: 0 };
    }
    stats.bySubject[result.subject].count++;
    stats.bySubject[result.subject].totalScore += result.score;
  });
  
  
  Object.keys(stats.byClass).forEach(classNum => {
    stats.byClass[classNum].averageScore = 
      stats.byClass[classNum].totalScore / stats.byClass[classNum].count;
  });
  
  Object.keys(stats.bySubject).forEach(subject => {
    stats.bySubject[subject].averageScore = 
      stats.bySubject[subject].totalScore / stats.bySubject[subject].count;
  });
  
  res.json(stats);
});


app.delete('/api/results/:id', (req, res) => {
  const id = req.params.id;
  const initialLength = resultsDB.length;
  resultsDB = resultsDB.filter(result => result.id !== id);
  
  if (resultsDB.length < initialLength) {
    saveResultsToFile();
    res.json({ message: 'Результат удален' });
  } else {
    res.status(404).json({ error: 'Результат не найден' });
  }
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});


app.listen(PORT, () => {
  console.log(`Сервер запущен на порту ${PORT}`);
  console.log(`Доступно по адресу: http://localhost:${PORT}`);
});

app.get('/api/random-test/:class/:subject', (req, res) => {
  const { class: classNum, subject } = req.params;

  if (!testsDB[classNum] || !testsDB[classNum][subject]) {
    return res.status(404).json({ error: 'Тест не найден' });
  }

  const allQuestions = testsDB[classNum][subject].questions;


  const shuffled = allQuestions.sort(() => Math.random() - 0.5);

  
  const random10 = shuffled.slice(0, 10);

  res.json({ questions: random10 });
});
app.post('/api/results', (req, res) => {
  const result = req.body;

  result.timestamp = new Date().toISOString();
  result.id = Date.now().toString();

  
  const percent = (result.correctAnswers / result.totalQuestions) * 100;

  if (percent >= 90) result.grade = 5;
  else if (percent >= 75) result.grade = 4;
  else if (percent >= 60) result.grade = 3;
  else result.grade = 2;

  resultsDB.push(result);
  saveResultsToFile();

  res.json({
    message: 'Результаты сохранены',
    id: result.id,
    grade: result.grade,
    score: percent
  });
});
