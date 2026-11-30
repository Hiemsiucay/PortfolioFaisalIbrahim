"""Jalankan server lokal untuk preview index.html."""

import http.server
import os
import socketserver
import threading
import webbrowser

PORT = 8000
BASE = os.path.dirname(os.path.abspath(__file__))
os.chdir(BASE)


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Mencegah browser meng-cache file saat sedang direvisi.
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def _json(self, body, head_only=False):
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if not head_only:
            self.wfile.write(body)

    def _probe(self, head_only=False):
        path = self.path.split("?", 1)[0]
        if path == "/health":
            # Dipakai Kiro / Live Preview untuk deteksi server.
            self._json(b'{"status":"ok","service":"portfolio-preview"}', head_only)
            return True
        if path == "/v1/models":
            # Probe internal Kiro, bukan aset website. Beri jawaban kosong.
            self._json(b'{"object":"list","data":[]}', head_only)
            return True
        return False

    def do_GET(self):
        if self._probe():
            return
        super().do_GET()

    def do_HEAD(self):
        if self._probe(head_only=True):
            return
        super().do_HEAD()


with socketserver.TCPServer(("127.0.0.1", PORT), Handler) as httpd:
    url = f"http://127.0.0.1:{PORT}/index.html"
    threading.Timer(0.7, lambda: webbrowser.open(url)).start()
    print(f"Preview: {url}")
    print("Tekan Ctrl+C untuk berhenti.")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nServer dihentikan.")
