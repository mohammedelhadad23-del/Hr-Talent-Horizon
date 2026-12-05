#!/usr/bin/env python3
"""جسر ZKTeco v1.1.0 — بيتكلم مع جهاز البصمة على الشبكة (بورت 4370) ويفتح HTTP محلي للبرنامج.

الأمان: بيسمع على 127.0.0.1 بس (مش على الشبكة)، ومحتاج كود ربط بيتولد عند التشغيل،
وبيرفض أي أصل (Origin) غير أصل البرنامج.

التشغيل على كمبيوتر في نفس شبكة الجهاز:
    pip install pyzk
    python zk-bridge.py 8088
وهو هيطبع «كود الربط» اللي بتكتبه في تاب «ربط جهاز البصمة» في البرنامج.
"""
import argparse
import hmac
import json
import secrets
from http.server import BaseHTTPRequestHandler, HTTPServer

MAX_BODY = 4096
VERSION = '1.1.0'
DEFAULT_ORIGIN = 'https://mohammedelhadad23-del.github.io'

try:
    from zk import ZK
    HAVE_ZK = True
except Exception:
    HAVE_ZK = False

CONF = {'token': '', 'origins': set(), 'demo': False}

DEMO_USERS = [{'pin': '1', 'name': 'أحمد علي'}, {'pin': '2', 'name': 'منى عادل'}]
DEMO_RECORDS = [
    {'pin': '1', 'time': '2026-12-01 08:05:12'},
    {'pin': '1', 'time': '2026-12-01 17:12:40'},
    {'pin': '2', 'time': '2026-12-01 08:22:03'},
    {'pin': '2', 'time': '2026-12-01 16:58:11'},
]


def open_device(b):
    zk = ZK(str(b.get('ip') or '').strip(),
            port=int(b.get('port') or 4370),
            timeout=10,
            password=int(b.get('key') or 0),
            force_udp=False,
            ommit_ping=True)
    return zk.connect()


class H(BaseHTTPRequestHandler):
    server_version = 'zk-bridge/' + VERSION
    sys_version = ''

    # ---------- helpers ----------
    def _origin(self):
        return self.headers.get('Origin') or ''

    def _origin_ok(self):
        o = self._origin()
        return (not o) or (o in CONF['origins'])

    def _cors(self):
        o = self._origin()
        if o and o in CONF['origins']:
            self.send_header('Access-Control-Allow-Origin', o)
            self.send_header('Vary', 'Origin')
            self.send_header('Access-Control-Allow-Headers', 'Content-Type, X-Pairing')
            self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
            self.send_header('Access-Control-Max-Age', '600')

    def _json(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode('utf-8')
        self.send_response(code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self._cors()
        self.end_headers()
        self.wfile.write(body)

    def _auth_ok(self):
        got = self.headers.get('X-Pairing') or ''
        return bool(CONF['token']) and hmac.compare_digest(got, CONF['token'])

    def _gate(self):
        """بيرجع True لو الطلب مسموح يكمل."""
        if not self._origin_ok():
            self._json(403, {'ok': False, 'error': 'الأصل غير مسموح'})
            return False
        if not self._auth_ok():
            self._json(401, {'ok': False, 'error': 'كود الربط غلط أو ناقص'})
            return False
        return True

    # ---------- verbs ----------
    def do_OPTIONS(self):
        if not self._origin_ok():
            self.send_response(403)
            self.send_header('Content-Length', '0')
            self.end_headers()
            return
        self.send_response(204)
        self.send_header('Content-Length', '0')
        self._cors()
        self.end_headers()

    def do_GET(self):
        if not self._gate():
            return
        if self.path.startswith('/status'):
            self._json(200, {'ok': True, 'name': 'zk-bridge', 'version': VERSION,
                             'pyzk': HAVE_ZK, 'demo': CONF['demo']})
        else:
            self._json(404, {'ok': False, 'error': 'not found'})

    def do_POST(self):
        try:
            n = int(self.headers.get('Content-Length') or 0)
        except ValueError:
            n = 0
        if n > MAX_BODY:
            self._json(413, {'ok': False, 'error': 'الطلب كبير'})
            return
        raw = self.rfile.read(n) if n else b''
        if not self._gate():
            return
        try:
            body = json.loads(raw or b'{}')
            if not isinstance(body, dict):
                raise ValueError
        except Exception:
            self._json(400, {'ok': False, 'error': 'طلب غير صالح'})
            return

        if self.path.startswith('/test'):
            if CONF['demo']:
                self._json(200, {'ok': True, 'device': 'Demo', 'firmware': 'demo-1.0', 'demo': True})
                return
            self._device_call(body, lambda c: {'ok': True,
                                               'firmware': _safe(c, 'get_firmware_version'),
                                               'serial': _safe(c, 'get_serialnumber'),
                                               'device': _safe(c, 'get_device_name')})
        elif self.path.startswith('/users'):
            if CONF['demo']:
                self._json(200, {'ok': True, 'users': DEMO_USERS, 'demo': True})
                return
            self._device_call(body, lambda c: {'ok': True,
                                               'users': [{'pin': str(u.user_id), 'name': u.name or ''}
                                                         for u in c.get_users()]})
        elif self.path.startswith('/logs'):
            if CONF['demo']:
                self._json(200, {'ok': True, 'records': DEMO_RECORDS, 'demo': True})
                return
            self._device_call(body, lambda c: {'ok': True,
                                               'records': [{'pin': str(a.user_id),
                                                            'time': a.timestamp.strftime('%Y-%m-%d %H:%M:%S')}
                                                           for a in c.get_attendance()]})
        else:
            self._json(404, {'ok': False, 'error': 'not found'})

    def _device_call(self, body, fn):
        if not HAVE_ZK:
            self._json(200, {'ok': False, 'error': 'pyzk مش مثبت: pip install pyzk'})
            return
        try:
            conn = open_device(body)
        except Exception as e:
            self._json(200, {'ok': False, 'error': 'تعذر الاتصال بالجهاز: %s' % e})
            return
        try:
            self._json(200, fn(conn))
        except Exception as e:
            self._json(200, {'ok': False, 'error': str(e)})
        finally:
            try:
                conn.disconnect()
            except Exception:
                pass

    def log_message(self, *a):
        pass


def _safe(conn, name):
    try:
        return getattr(conn, name)()
    except Exception:
        return ''


def main():
    ap = argparse.ArgumentParser(description='جسر ZKTeco')
    ap.add_argument('port', nargs='?', type=int, default=8088)
    ap.add_argument('--token', default='', help='كود ربط ثابت (الافتراضي بيتولد عشوائيًا)')
    ap.add_argument('--origin', action='append', default=[],
                    help='أصل مسموح (افتراضيًا أصل البرنامج على GitHub Pages)')
    ap.add_argument('--demo', action='store_true', help='بيانات تجريبية للاختبار بدون جهاز')
    a = ap.parse_args()

    CONF['token'] = a.token or secrets.token_urlsafe(9)
    CONF['origins'] = set(a.origin) if a.origin else {DEFAULT_ORIGIN}
    CONF['demo'] = a.demo

    print('جسر ZKTeco v%s شغال على http://127.0.0.1:%d (محلي فقط)' % (VERSION, a.port), flush=True)
    print('كود الربط: %s' % CONF['token'], flush=True)
    print('الأصول المسموحة: %s' % '، '.join(sorted(CONF['origins'])), flush=True)
    if a.demo:
        print('⚠ وضع تجريبي: البيانات المرجّعة وهمية للاختبار فقط.', flush=True)
    HTTPServer(('127.0.0.1', a.port), H).serve_forever()


if __name__ == '__main__':
    main()
