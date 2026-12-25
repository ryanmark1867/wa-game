import http.server,os,re,sys
class H(http.server.BaseHTTPRequestHandler):
    def do_OPTIONS(s): s.send_response(204); s.send_header('Access-Control-Allow-Origin','http://localhost:8123'); s.send_header('Access-Control-Allow-Headers','*'); s.end_headers()
    def do_POST(s):
        n=os.path.basename(s.path); d=s.rfile.read(int(s.headers['Content-Length'])); ok=re.fullmatch(r'[\w-]+\.f32',n)
        if ok: open('wav/pcm/'+n,'wb').write(d)
        s.send_response(200 if ok else 400); s.send_header('Access-Control-Allow-Origin','http://localhost:8123'); s.end_headers()
    def log_message(s,*a): pass
http.server.ThreadingHTTPServer(('127.0.0.1',8124),H).serve_forever()
