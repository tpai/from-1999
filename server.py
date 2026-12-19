#!/usr/bin/env python3
"""From 1999：提供遊戲靜態檔案（只接受本機與 192.168.x.x 區網）。
用法：python3 server.py [port]（預設 8780）"""
import http.server, ipaddress, os, sys
ROOT = os.path.dirname(os.path.abspath(__file__))
ALLOW = [ipaddress.ip_network(n) for n in ('127.0.0.0/8', '192.168.0.0/16', '::1/128')]

class Srv(http.server.ThreadingHTTPServer):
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
        return p.endswith(('.py', '.json', '.log')) or p.startswith(('/source', '/api/'))
    def do_GET(self):
        if self.blocked(): return self.send_error(404)
        return super().do_GET()
    def do_HEAD(self):
        if self.blocked(): return self.send_error(404)
        return super().do_HEAD()
    def do_POST(self): return self.send_error(404)

port = int(sys.argv[1]) if len(sys.argv) > 1 else 8780
print(f'serving on 0.0.0.0:{port}', flush=True)
Srv(('0.0.0.0', port), H).serve_forever()
