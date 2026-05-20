CREATE DATABASE test_system;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(100),
  password VARCHAR(255)
);

CREATE TABLE questions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  subject VARCHAR(50),
  question TEXT,
  option1 VARCHAR(255),
  option2 VARCHAR(255),
  option3 VARCHAR(255),
  option4 VARCHAR(255),
  correct_option INT
);

CREATE TABLE results (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  subject VARCHAR(50),
  score INT,
  date_taken DATETIME DEFAULT CURRENT_TIMESTAMP
);
student_name VARCHAR(100)

SELECT * FROM questions
WHERE subject = ''
ORDER BY RAND()
LIMIT 10;



