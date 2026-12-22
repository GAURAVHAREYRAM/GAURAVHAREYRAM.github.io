"""
=============================================================================
PORTFOLIO WEBSITE - SECURE LOCAL SERVER & ADMIN API
=============================================================================
Runs a local web server with owner authentication and API endpoints to:
1. Serve the website (http://localhost:8000)
2. Authenticate the website owner (Admin Login)
3. Save data changes directly to js/portfolio-data.js
4. Upload photos directly to assets/img/
5. Upload research paper and resume PDFs directly to assets/docs/

Run with:
    python server.py
=============================================================================
"""

import http.server
import socketserver
import json
import os
import sys
import hashlib
import secrets
import base64
import mimetypes
import urllib.request
import urllib.parse
from datetime import datetime

PORT = 8000
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CONFIG_FILE = os.path.join(BASE_DIR, 'admin-config.json')
VISITOR_LOGS_FILE = os.path.join(BASE_DIR, 'visitor-logs.json')
DATA_JS_FILE = os.path.join(BASE_DIR, 'js', 'portfolio-data.js')

PRIVATE_FILES = {'admin-config.json', 'visitor-logs.json'}

# Active admin session tokens {token: timestamp}
ACTIVE_SESSIONS = set()

def hash_password(password, salt=None):
    if salt is None:
        salt = secrets.token_hex(16)
    hashed = hashlib.sha256((salt + password).encode('utf-8')).hexdigest()
    return f"{salt}:{hashed}"

def verify_password(password, stored_hash):
    try:
        salt, expected_hash = stored_hash.split(':')
        actual_hash = hashlib.sha256((salt + password).encode('utf-8')).hexdigest()
        return secrets.compare_digest(actual_hash, expected_hash)
    except Exception:
        return False

def get_admin_config():
    if not os.path.exists(CONFIG_FILE):
        # Default password is: admin2026
        default_config = {
            "passwordHash": hash_password("admin2026"),
            "defaultNote": "Change your password anytime from the Admin Portal"
        }
        with open(CONFIG_FILE, 'w', encoding='utf-8') as f:
            json.dump(default_config, f, indent=2)
        return default_config
    try:
        with open(CONFIG_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return {"passwordHash": hash_password("admin2026")}

def save_admin_config(config):
    with open(CONFIG_FILE, 'w', encoding='utf-8') as f:
        json.dump(config, f, indent=2)

def load_local_visitor_logs():
    if not os.path.exists(VISITOR_LOGS_FILE):
        return []
    try:
        with open(VISITOR_LOGS_FILE, 'r', encoding='utf-8') as f:
            data = json.load(f)
            return data if isinstance(data, list) else []
    except Exception:
        return []

def save_local_visitor_logs(logs):
    with open(VISITOR_LOGS_FILE, 'w', encoding='utf-8') as f:
        json.dump(logs, f, indent=2, ensure_ascii=False)

class PortfolioRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def do_GET(self):
        url_path = self.path.split('?')[0]
        clean_name = os.path.basename(url_path.lstrip('/'))

        # Never expose private local files directly over HTTP
        if clean_name in PRIVATE_FILES:
            self.send_error(403, "Forbidden")
            return

        if url_path == '/api/visitor-logs':
            self.handle_get_visitor_logs()
        elif url_path == '/api/tracker-settings':
            self.handle_get_tracker_settings()
        else:
            super().do_GET()

    def do_POST(self):
        url_path = self.path.split('?')[0]

        if url_path == '/api/login':
            self.handle_login()
        elif url_path == '/api/verify-session':
            self.handle_verify_session()
        elif url_path == '/api/save-data':
            self.handle_save_data()
        elif url_path == '/api/upload-file':
            self.handle_upload_file()
        elif url_path == '/api/change-password':
            self.handle_change_password()
        elif url_path == '/api/visitor-log':
            self.handle_record_visitor_log()
        elif url_path == '/api/clear-visitor-logs':
            self.handle_clear_visitor_logs()
        elif url_path == '/api/tracker-settings':
            self.handle_save_tracker_settings()
        else:
            self.send_error(404, "Endpoint not found")

    def read_json_body(self):
        content_length = int(self.headers.get('Content-Length', 0))
        if content_length <= 0:
            return None
        body = self.rfile.read(content_length).decode('utf-8')
        try:
            return json.loads(body)
        except Exception:
            return None

    def send_json(self, status_code, payload):
        self.send_response(status_code)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        self.wfile.write(json.dumps(payload).encode('utf-8'))

    def check_auth(self):
        auth_header = self.headers.get('Authorization', '')
        if auth_header.startswith('Bearer '):
            token = auth_header[7:].strip()
            if token in ACTIVE_SESSIONS:
                return True
        return False

    def handle_login(self):
        data = self.read_json_body()
        if not data or 'password' not in data:
            self.send_json(400, {"success": False, "message": "Missing password"})
            return

        password = data['password']
        config = get_admin_config()
        if verify_password(password, config.get('passwordHash', '')):
            token = secrets.token_hex(32)
            ACTIVE_SESSIONS.add(token)
            self.send_json(200, {
                "success": True, 
                "token": token,
                "message": "Authenticated successfully"
            })
        else:
            self.send_json(401, {"success": False, "message": "Invalid password"})

    def handle_verify_session(self):
        if self.check_auth():
            self.send_json(200, {"success": True, "valid": True})
        else:
            self.send_json(401, {"success": False, "valid": False})

    def handle_save_data(self):
        if not self.check_auth():
            self.send_json(401, {"success": False, "message": "Unauthorized"})
            return

        data = self.read_json_body()
        if not data or 'portfolioData' not in data:
            self.send_json(400, {"success": False, "message": "Invalid payload format"})
            return

        portfolio_data = data['portfolioData']
        
        # Serialize to formatted JavaScript variable
        json_str = json.dumps(portfolio_data, indent=2, ensure_ascii=False)
        js_content = f"""/**
 * =========================================================================
 * PORTFOLIO DATA CONFIGURATION (Auto-saved via Admin Portal)
 * =========================================================================
 * Updated on: {os.path.basename(BASE_DIR)}
 */

const PORTFOLIO_DATA = {json_str};
"""

        try:
            with open(DATA_JS_FILE, 'w', encoding='utf-8') as f:
                f.write(js_content)
            self.send_json(200, {"success": True, "message": "Portfolio data saved successfully!"})
        except Exception as e:
            self.send_json(500, {"success": False, "message": f"Failed to save file: {str(e)}"})

    def handle_upload_file(self):
        if not self.check_auth():
            self.send_json(401, {"success": False, "message": "Unauthorized"})
            return

        data = self.read_json_body()
        if not data or 'filename' not in data or 'fileData' not in data or 'targetFolder' not in data:
            self.send_json(400, {"success": False, "message": "Missing file upload parameters"})
            return

        filename = os.path.basename(data['filename'])
        target_folder = data['targetFolder'] # 'img' or 'docs'
        file_data_base64 = data['fileData']

        if target_folder not in ['img', 'docs']:
            self.send_json(400, {"success": False, "message": "Invalid target folder"})
            return

        # Strip base64 header if present (e.g. data:image/png;base64,...)
        if ',' in file_data_base64:
            file_data_base64 = file_data_base64.split(',', 1)[1]

        try:
            raw_bytes = base64.b64decode(file_data_base64)
            dest_dir = os.path.join(BASE_DIR, 'assets', target_folder)
            os.makedirs(dest_dir, exist_ok=True)
            dest_path = os.path.join(dest_dir, filename)

            with open(dest_path, 'wb') as f:
                f.write(raw_bytes)

            relative_path = f"assets/{target_folder}/{filename}"
            self.send_json(200, {
                "success": True,
                "filePath": relative_path,
                "message": f"File uploaded successfully to {relative_path}"
            })
        except Exception as e:
            self.send_json(500, {"success": False, "message": f"Upload failed: {str(e)}"})

    def handle_change_password(self):
        if not self.check_auth():
            self.send_json(401, {"success": False, "message": "Unauthorized"})
            return

        data = self.read_json_body()
        if not data or 'newPassword' not in data or not data['newPassword']:
            self.send_json(400, {"success": False, "message": "New password is required"})
            return

        new_password = data['newPassword']
        if len(new_password) < 4:
            self.send_json(400, {"success": False, "message": "Password must be at least 4 characters"})
            return

        config = get_admin_config()
        config['passwordHash'] = hash_password(new_password)
        save_admin_config(config)

        self.send_json(200, {"success": True, "message": "Password updated successfully!"})

    def handle_record_visitor_log(self):
        data = self.read_json_body()
        if not data:
            self.send_json(400, {"success": False, "message": "Invalid payload"})
            return

        name = str(data.get('name', '')).strip()[:120]
        contact = str(data.get('contact', '')).strip()[:120]
        if not name or not contact:
            self.send_json(400, {"success": False, "message": "Name and contact are required"})
            return

        entry = {
            "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "event": str(data.get('event', 'Website Visit'))[:80],
            "name": name,
            "contact": contact,
            "contactType": str(data.get('contactType', 'Contact'))[:30],
            "target": str(data.get('target', ''))[:160],
            "device": str(data.get('device', ''))[:160],
            "pageUrl": str(data.get('pageUrl', ''))[:200],
            "referrer": str(data.get('referrer', 'Direct'))[:200],
            "source": "Local"
        }

        logs = load_local_visitor_logs()
        logs.insert(0, entry)
        save_local_visitor_logs(logs[:1000])
        self.send_json(200, {"success": True})

    def handle_get_visitor_logs(self):
        if not self.check_auth():
            self.send_json(401, {"success": False, "message": "Unauthorized"})
            return

        local_logs = load_local_visitor_logs()
        cloud_logs = []
        cloud_error = None

        # Optionally pull live logs from owner's private Google Apps Script endpoint
        config = get_admin_config()
        owner_read_key = str(config.get('ownerReadKey', '')).strip()
        endpoint_url = ''
        parsed_qs = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
        if 'endpoint' in parsed_qs and parsed_qs['endpoint']:
            endpoint_url = parsed_qs['endpoint'][0].strip()

        if endpoint_url and owner_read_key and endpoint_url.startswith('https://'):
            try:
                sep = '&' if '?' in endpoint_url else '?'
                fetch_url = f"{endpoint_url}{sep}key={urllib.parse.quote(owner_read_key)}"
                req = urllib.request.Request(fetch_url, headers={'User-Agent': 'PortfolioAdmin/1.0'})
                with urllib.request.urlopen(req, timeout=8) as resp:
                    cloud_payload = json.loads(resp.read().decode('utf-8'))
                    if cloud_payload.get('ok') and isinstance(cloud_payload.get('logs'), list):
                        for item in cloud_payload['logs']:
                            item['source'] = 'Live Site'
                            cloud_logs.append(item)
                    else:
                        cloud_error = cloud_payload.get('error', 'Cloud tracker denied read access')
            except Exception as exc:
                cloud_error = str(exc)

        combined = cloud_logs + local_logs
        self.send_json(200, {
            "success": True,
            "logs": combined,
            "cloudCount": len(cloud_logs),
            "localCount": len(local_logs),
            "cloudError": cloud_error
        })

    def handle_clear_visitor_logs(self):
        if not self.check_auth():
            self.send_json(401, {"success": False, "message": "Unauthorized"})
            return
        save_local_visitor_logs([])
        self.send_json(200, {"success": True, "message": "Local visitor logs cleared."})

    def handle_get_tracker_settings(self):
        if not self.check_auth():
            self.send_json(401, {"success": False, "message": "Unauthorized"})
            return
        config = get_admin_config()
        self.send_json(200, {
            "success": True,
            "googleSheetUrl": config.get('googleSheetUrl', ''),
            "hasOwnerReadKey": bool(config.get('ownerReadKey', ''))
        })

    def handle_save_tracker_settings(self):
        if not self.check_auth():
            self.send_json(401, {"success": False, "message": "Unauthorized"})
            return
        data = self.read_json_body() or {}
        config = get_admin_config()
        if 'googleSheetUrl' in data:
            config['googleSheetUrl'] = str(data['googleSheetUrl']).strip()
        if 'ownerReadKey' in data and str(data['ownerReadKey']).strip():
            config['ownerReadKey'] = str(data['ownerReadKey']).strip()
        save_admin_config(config)
        self.send_json(200, {"success": True, "message": "Private tracker settings saved locally!"})

def run_server():
    # Initialize admin config on first start
    get_admin_config()
    print("=" * 70)
    print("   PORTFOLIO WEBSITE & SECURE ADMIN SERVER")
    print("=" * 70)
    print(f" * Serving website at:       http://localhost:{PORT}")
    print(f" * Admin Portal at:          http://localhost:{PORT}/admin.html")
    print(f" * Default Admin Password:   admin2026")
    print("   (You can change the password anytime inside the Admin Portal)")
    print("=" * 70)
    print(" Press Ctrl+C to stop the server.\n")

    # Allow immediate address reuse
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("127.0.0.1", PORT), PortfolioRequestHandler) as httpd:
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down server.")

if __name__ == '__main__':
    run_server()
