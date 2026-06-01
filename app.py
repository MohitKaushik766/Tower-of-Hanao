from flask import Flask, render_template, request, jsonify
import json
import os

app = Flask(__name__)

# Ensure data directory exists
DATA_DIR = os.path.join(os.path.dirname(__file__), 'data')
SCORES_FILE = os.path.join(DATA_DIR, 'scores.json')

if not os.path.exists(DATA_DIR):
    os.makedirs(DATA_DIR)

if not os.path.exists(SCORES_FILE):
    with open(SCORES_FILE, 'w') as f:
        json.dump({"best_scores": []}, f)

@app.route('/')
def index():
    """Render the main game interface."""
    return render_template('index.html')

@app.route('/api/scores', methods=['GET', 'POST'])
def manage_scores():
    """API endpoint to save and retrieve high scores."""
    if request.method == 'GET':
        try:
            with open(SCORES_FILE, 'r') as f:
                data = json.load(f)
            return jsonify(data)
        except Exception as e:
            return jsonify({"error": str(e)}), 500

    if request.method == 'POST':
        try:
            new_score = request.json
            with open(SCORES_FILE, 'r') as f:
                data = json.load(f)
            
            data['best_scores'].append(new_score)
            # Sort by fewest moves, then fastest time
            data['best_scores'].sort(key=lambda x: (x['moves'], x['time']))
            # Keep top 10
            data['best_scores'] = data['best_scores'][:10]

            with open(SCORES_FILE, 'w') as f:
                json.dump(data, f, indent=4)
                
            return jsonify({"status": "success", "scores": data['best_scores']})
        except Exception as e:
            return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    try:
        from waitress import serve
        print("TOWER CORE ONLINE: Production WSGI server running on http://127.0.0.1:5000")
        serve(app, host='127.0.0.1', port=5000)
    except ImportError:
        print("waitress not installed. Running with Flask development server...")
        app.run(debug=True, host='127.0.0.1', port=5000)