import json
from flask import Flask, render_template, request, jsonify

# Initialize the Flask application
app = Flask(__name__)

HIGH_SCORES_FILE = 'high_scores.json'

def get_high_scores():
    """Reads high scores from the JSON file."""
    try:
        with open(HIGH_SCORES_FILE, 'r') as f:
            scores = json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        scores = []
    return scores

def save_high_scores(scores):
    """Saves high scores to the JSON file."""
    with open(HIGH_SCORES_FILE, 'w') as f:
        json.dump(scores, f, indent=2)

@app.route('/')
def index():
    """Serves the main game page."""
    return render_template('index.html')

@app.route('/api/scores', methods=['GET', 'POST'])
def handle_scores():
    """Handles getting and submitting high scores."""
    if request.method == 'GET':
        return jsonify(get_high_scores())
    
    if request.method == 'POST':
        data = request.get_json()
        name = data.get('name', 'Anonymous')
        score = data.get('score', 0)
        
        scores = get_high_scores()
        scores.append({'name': name, 'score': score})
        
        # Sort scores descending and keep the top 5
        scores_sorted = sorted(scores, key=lambda item: item['score'], reverse=True)
        save_high_scores(scores_sorted[:5])
        
        return jsonify({'status': 'success'}), 201

# This part allows you to run the app directly from the command line
if __name__ == '__main__':
    app.run(debug=True)