#!/usr/bin/env python3
"""Simple HTTP server to serve the preview and proxy Railway API (no CORS issues)"""

from http.server import HTTPServer, SimpleHTTPRequestHandler
import urllib.request
import json

class CORSRequestHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', '*')
        SimpleHTTPRequestHandler.end_headers(self)
    
    def do_GET(self):
        if self.path == '/api/creators':
            # Proxy request to Railway
            try:
                railway_url = 'https://collablyy-production.up.railway.app/api/v1/creators?page=1&page_size=6'
                with urllib.request.urlopen(railway_url) as response:
                    data = response.read()
                    self.send_response(200)
                    self.send_header('Content-Type', 'application/json')
                    self.end_headers()
                    self.wfile.write(data)
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                error = {'error': str(e)}
                self.wfile.write(json.dumps(error).encode())
        else:
            # Serve static files
            SimpleHTTPRequestHandler.do_GET(self)

if __name__ == '__main__':
    PORT = 8080
    print(f'✓ Server starting on http://localhost:{PORT}')
    print(f'✓ Open: http://localhost:{PORT}/standalone-preview.html')
    print('✓ Press Ctrl+C to stop')
    
    server = HTTPServer(('localhost', PORT), CORSRequestHandler)
    server.serve_forever()
