import json

# This mimics what the AI will eventually do
question = {
    "subject": "Electrical Engineering",
    "topic": "Ohm's Law",
    "content": "What is the formula for Ohm's Law?",
    "correct_answer": "V = I * R"
}

with open('sample_question.json', 'w') as f:
    json.dump(question, f)

print("Success! Created a sample question file.")