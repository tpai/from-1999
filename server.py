#!/usr/bin/env python3
"""From 1999：提供遊戲靜態檔案（只接受本機與 192.168.x.x 區網）。
用法：python3 server.py [port]（預設 8780）
網路上的芳鄰的 /api/presence 與 NSM 的 /api/nsm/* 轉給本機 Worker（127.0.0.1:8787，啟動方式見 deploy/README.md）"""
import http.server, ipaddress, os, sys, urllib.error, urllib.request
ROOT = os.path.dirname(os.path.abspath(__file__))
API = 'http://127.0.0.1:8787'
ALLOW = [ipaddress.ip_network(n) for n in ('127.0.0.0/8', '192.168.0.0/16', '::1/128')]

class Srv(http.server.ThreadingHTTPServer):
    request_queue_size = 64
    def verify_request(self, request, addr):
        ip = ipaddress.ip_address(addr[0])
        if getattr(ip, 'ipv4_mapped', None): ip = ip.ipv4_mapped
        return any(ip.version == n.version and ip in n for n in ALLOW)

class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache'); super().end_headers()
    def log_message(self, *a): pass
    def blocked(self):
        p = self.path.split('?')[0]
        return p.endswith(('.py', '.json', '.log')) or p.startswith(('/source', '/api/', '/worker', '/deploy', '/.'))
    def do_GET(self):
        if self.blocked(): return self.send_error(404)
        return super().do_GET()
    def do_HEAD(self):
        if self.blocked(): return self.send_error(404)
        return super().do_HEAD()
    def do_POST(self):
        size = int(self.headers.get('Content-Length') or 0)
        limit = {'/api/presence': 512, '/api/nsm/poll': 512, '/api/nsm/file': 512, '/api/nsm/leave': 512, '/api/nsm/send': 420000}
        if size > limit.get(self.path, -1): return self.send_error(404)
        body = self.rfile.read(size)
        if self.headers.get('Origin') != f"http://{self.headers.get('Host')}": return self.send_error(403)
        req = urllib.request.Request(API + self.path, body, {'Content-Type': 'application/json', 'Origin': 'http://localhost:8780'})
        try:
            with urllib.request.urlopen(req, timeout=5) as r: status, out = r.status, r.read()
        except urllib.error.HTTPError as e: status, out = e.code, e.read()
        except OSError: return self.send_error(502)
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(out)))
        self.end_headers()
        self.wfile.write(out)

port = int(sys.argv[1]) if len(sys.argv) > 1 else 8780
print(f'serving on 0.0.0.0:{port}', flush=True)
Srv(('0.0.0.0', port), H).serve_forever()
