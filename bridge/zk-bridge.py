#!/usr/bin/env python3
"""جسر ZKTeco: بيتكلم مع جهاز البصمة على الشبكة (بورت 4370) ويفتح HTTP محلي للبرنامج.

التشغيل على كمبيوتر في نفس شبكة الجهاز:
    pip install pyzk
    python zk-bridge.py 8088
ثم في البرنامج: الحضور والانصراف > ربط جهاز البصمة > عنوان الجسر = http://127.0.0.1:8088 > اختبار الجسر.
"""
import json
import sys
from http.server import BaseHTTPRequestHandler, HTTPServer

try:
    from zk import ZK
    HAVE_ZK = True
except Exception:
    HAVE_ZK = False


def open_device(b):
    zk = ZK(str(b.get('ip') or '').strip(),
            port=int(b.get('port') or 4370),
            timeout=10,
            password=int(b.get('key') or 0),
            force_udp=False,
            ommit_ping=True)
    return zk.connect()


class H(BaseHTTPRequestHandler):
    def _cors(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')

    def _json(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode('utf-8')
        self.send_response(code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self._cors()
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.end_headers()

    def do_GET(self):
        if self.path.startswith('/status'):
            self._json(200, {'ok': True, 'name': 'zk-bridge', 'version': '1.0', 'pyzk': HAVE_ZK})
        else:
            self._json(404, {'ok': False, 'error': 'not found'})

    def do_POST(self):
        n = int(self.headers.get('Content-Length') or 0)
        try:
            body = json.loads(self.rfile.read(n) or b'{}')
        except Exception:
            body = {}
        if not HAVE_ZK:
            self._json(200, {'ok': False, 'error': 'pyzk مش مثبت: pip install pyzk'})
            return
        try:
            conn = open_device(body)
        except Exception as e:
            self._json(200, {'ok': False, 'error': 'تعذر الاتصال بالجهاز: %s' % e})
            return
        try:
            if self.path.startswith('/test'):
                info = {'ok': True}
                for key, fn in (('firmware', 'get_firmware_version'), ('serial', 'get_serialnumber'), ('device', 'get_device_name')):
                    try:
                        info[key] = getattr(conn, fn)()
                    except Exception:
                        pass
                self._json(200, info)
            elif self.path.startswith('/users'):
                users = [{'pin': str(u.user_id), 'name': u.name or ''} for u in conn.get_users()]
                self._json(200, {'ok': True, 'users': users})
            elif self.path.startswith('/logs'):
                recs = [{'pin': str(a.user_id), 'time': a.timestamp.strftime('%Y-%m-%d %H:%M:%S')}
                        for a in conn.get_attendance()]
                self._json(200, {'ok': True, 'records': recs})
            else:
                self._json(404, {'ok': False, 'error': 'not found'})
        except Exception as e:
            self._json(200, {'ok': False, 'error': str(e)})
        finally:
            try:
                conn.disconnect()
            except Exception:
                pass

    def log_message(self, *a):
        pass


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8088
    print('zk-bridge على http://127.0.0.1:%d' % port)
    HTTPServer(('0.0.0.0', port), H).serve_forever()
