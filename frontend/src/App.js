import React, { useEffect, useState } from 'react';
import axios from 'axios';

function App() {
  const [questions, setQuestions] = useState([]);
  const [grades, setGrades] = useState([]);
  const [userAnswer, setUserAnswer] = useState("");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const qRes = await axios.get('http://localhost:5000/questions');
    setQuestions(qRes.data);
    const gRes = await axios.get('http://localhost:5000/gradebook');
    setGrades(gRes.data);
  };

  const submitAnswer = (qId, correctAns) => {
    axios.post('http://localhost:5000/check-answer', { 
      questionId: qId,
      answer: userAnswer,
      correct: correctAns 
    })
    .then(res => {
      setFeedback(res.data.message);
      fetchData(); // Refresh the gradebook automatically
    });
  };

  return (
    <div style={{ padding: '40px', fontFamily: 'Arial', maxWidth: '800px', margin: 'auto' }}>
      <h1>EduAI Dashboard</h1>
      
      {/* Student Section */}
      <div style={{ background: '#fff', padding: '20px', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
        {questions.map(q => (
          <div key={q.id}>
            <h3>Topic: {q.topic}</h3>
            <p>{q.content}</p>
            <input onChange={(e) => setUserAnswer(e.target.value)} style={{ width: '80%', padding: '10px' }} />
            <button onClick={() => submitAnswer(q.id, q.correct_answer)} style={{ padding: '10px', marginLeft: '10px', cursor: 'pointer' }}>Submit</button>
            <p><strong>{feedback}</strong></p>
          </div>
        ))}
      </div>

      <hr style={{ margin: '40px 0' }} />

      {/* Teacher Section: The Gradebook */}
      <h2>Teacher Gradebook (Live)</h2>
      <table border="1" cellPadding="10" style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
        <thead style={{ background: '#eee' }}>
          <tr>
            <th>Topic</th>
            <th>Student Answer</th>
            <th>AI Score</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          {grades.map(g => (
            <tr key={g.id}>
              <td>{g.topic}</td>
              <td>{g.student_answer}</td>
              <td style={{ color: g.ai_score > 0.8 ? 'green' : 'red' }}>
                {(g.ai_score * 100).toFixed(0)}%
              </td>
              <td>{new Date(g.submitted_at).toLocaleTimeString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;