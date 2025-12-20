from sentence_transformers import SentenceTransformer, util
import sys
import json

# Load a small, fast AI model
model = SentenceTransformer('all-MiniLM-L6-v2')

def check_similarity(student_answer, correct_answer):
    # Convert sentences to "vectors" (numbers the computer understands)
    emb1 = model.encode(student_answer)
    emb2 = model.encode(correct_answer)
    
    # Calculate how close they are (0 to 1)
    cos_sim = util.cos_sim(emb1, emb2)
    return float(cos_sim)

if __name__ == '__main__':
    # Get the data sent from our Node.js backend
    data = json.loads(sys.argv[1])
    score = check_similarity(data['student'], data['correct'])
    
    # Print the score so Node.js can read it
    print(score)