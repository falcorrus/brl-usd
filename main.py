import requests
from bs4 import BeautifulSoup
import re
import json
import os
from flask import Flask, request, make_response, send_from_directory

app = Flask(__name__, static_folder='static', static_url_path='')

def fetch_rate(url):
    headers = {'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}
    try:
        response = requests.get(url, headers=headers, timeout=10)
        response.raise_for_status()
        soup = BeautifulSoup(response.text, 'html.parser')
        for table in soup.find_all('table'):
            for tr in table.find_all('tr'):
                row_text = tr.get_text()
                if all(k in row_text for k in ["Exchanger", "Give", "Get", "Reserve", "Reviews"]):
                    get_idx = -1
                    for i, cell in enumerate(tr.find_all(['th', 'td'])):
                        if "Get" in cell.get_text():
                            get_idx = i
                            break
                    if get_idx != -1:
                        rows = [r for r in table.find_all('tr') if r != tr]
                        if len(rows) >= 5:
                            val = rows[4].find_all('td')[get_idx].get_text(strip=True)
                            match = re.search(r'(\d+\.\d+)', val)
                            if match:
                                return float(match.group(1))
        return "Error: Rate not found in table"
    except Exception as e:
        return f"Error: {str(e)}"

def get_rates_json():
    data = {"RUB": fetch_rate("https://www.bestchange.com/tether-trc20-to-tinkoff.html")}
    return json.dumps(data), 200, {'Content-Type': 'application/json'}

@app.route('/api/rates')
def api_rates_route():
    return get_rates_json()

@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def catch_all(path):
    # If path is api/rates, handle it
    if path == "api/rates":
        return get_rates_json()
    
    # Serve static files if they exist
    if path != "" and os.path.exists(os.path.join(app.static_folder, path)):
        return send_from_directory(app.static_folder, path)
    
    # Fallback to index.html for SPA
    return send_from_directory(app.static_folder, 'index.html')

# --- Entry point for Google Cloud Functions (getExchangeRubFunction) ---
def main(cloud_request):
    """
    This function is called by Google Cloud Functions.
    cloud_request is a Flask request object.
    """
    # If it's a direct API call or has specific headers, return JSON
    if cloud_request.path == '/api/rates' or 'application/json' in cloud_request.headers.get('Accept', ''):
        return get_rates_json()
    
    # Otherwise, return rates as default for backward compatibility
    # (since the original CF only returned JSON)
    data = {"RUB": fetch_rate("https://www.bestchange.com/tether-trc20-to-tinkoff.html")}
    return json.dumps(data), 200, {'Content-Type': 'application/json'}

@app.after_request
def add_cors(response):
    response.headers['Access-Control-Allow-Origin'] = '*'
    response.headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS'
    response.headers['Access-Control-Allow-Headers'] = 'Content-Type'
    return response

if __name__ == "__main__":
    app.run(host='0.0.0.0', port=8080)
