"""Testes HTTP reais. Use APENAS com um banco de testes vazio.
HAIRSTYLE_TEST_URL=http://127.0.0.1:8080 python tests/integration.py
Cria duas contas e mensagens de teste. Não usar contra o banco de produção.
"""
import http.cookiejar
import json
import os
from pathlib import Path
import re
import unittest
import urllib.error
import urllib.request
import uuid

BASE = os.environ.get('HAIRSTYLE_TEST_URL', '').rstrip('/')

class Client:
    def __init__(self):
        self.opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
        self.csrf = None
        self.get()

    def request(self, action, data=None, token=None):
        headers = {}
        if data is not None:
            headers = {'Content-Type': 'application/json', 'X-CSRF-Token': self.csrf if token is None else token}
        req = urllib.request.Request(BASE + '/api/index.php?action=' + action, data=json.dumps(data).encode() if data is not None else None, headers=headers)
        try: response = self.opener.open(req, timeout=20)
        except urllib.error.HTTPError as error: response = error
        result = json.load(response)
        if 'csrf' in result: self.csrf = result['csrf']
        return response.status, result

    def get(self): return self.request('session')

@unittest.skipUnless(BASE, 'Defina HAIRSTYLE_TEST_URL apontando para um banco de testes.')
class Integration(unittest.TestCase):
    def test_complete_account_lifecycle(self):
        a, b = Client(), Client()
        suffix = uuid.uuid4().hex[:10]
        email = 'a-' + suffix + '@example.com'
        password = 'Inicial!123'
        account = {'name': 'Pessoa Á Teste', 'email': email, 'password': password, 'confirm': password}
        status, _ = a.request('register', account, token='invalid')
        self.assertEqual(status, 403)
        status, first = a.request('register', account)
        self.assertEqual(status, 201, first)
        self.assertNotIn('senha', json.dumps(first))
        self.assertEqual(first['profile']['prefs'], [])
        self.assertEqual(a.get()[1]['user']['name'], account['name'])
        self.assertEqual(b.request('register', account)[0], 409)
        self.assertEqual(b.request('login', {'email': email, 'password': 'wrong'})[0], 401)
        self.assertEqual(b.request('login', {'email': email, 'password': password})[0], 200)

        hair = {'cut': 'repicado', 'color': '#4a2c20', 'texture': 'ondulado', 'style': 'natural', 'face': 'oval', 'length': 2}
        self.assertEqual(a.request('create-look', {'name': 'Inválido', 'items': [{**hair, 'length': 99}]})[0], 422)
        self.assertEqual(a.get()[1]['looks'], [])
        status, saved = a.request('create-look', {'name': 'Meu visual', 'items': [hair]})
        self.assertEqual(status, 201, saved)
        look_id = saved['looks'][0]['id']
        self.assertEqual(a.request('favorite', {'id': look_id, 'favorite': True})[1]['looks'][0]['favorite'], True)
        second = {**hair, 'cut': 'degrade', 'color': '#d9b36c', 'length': 0, 'style': 'franja', 'texture': 'liso'}
        status, saved = a.request('create-look', {'name': 'Comparação teste', 'items': [hair, second]})
        self.assertEqual(status, 201)
        pair_id = saved['looks'][0]['id']
        self.assertEqual(saved['looks'][0]['pair'], [hair, second])
        self.assertEqual(len(b.get()[1]['looks']), 2)

        profile = {**first['profile'], 'name': 'Pessoa atualizada', 'face': 'quadrado', 'texture': 'crespo', 'length': 0, 'prefs': ['Cores naturais']}
        self.assertEqual(a.request('profile', {**profile, 'prefs': ['<script>bad</script>']})[0], 422)
        self.assertEqual(a.request('profile', profile)[0], 200)
        self.assertEqual(b.get()[1]['profile']['texture'], 'crespo')
        self.assertEqual(a.request('profile', {**profile, 'email': 'novo-' + email})[0], 422)
        status, result = a.request('profile', {**profile, 'email': 'novo-' + email, 'currentPassword': password})
        self.assertEqual(status, 200, result)
        email = 'novo-' + email
        self.assertEqual(result['user']['email'], email)
        self.assertEqual(a.request('contact', {'name': 'Pessoa', 'email': email, 'message': 'Mensagem de integração com acentuação.'})[0], 201)

        self.assertEqual(b.request('logout', {})[0], 200)
        self.assertEqual(b.get()[1]['user'], None)
        self.assertEqual(b.request('delete-look', {'id': look_id})[0], 401)
        other = {'name': 'Pessoa B', 'email': 'b-' + suffix + '@example.com', 'password': password, 'confirm': password}
        self.assertEqual(b.request('register', other)[0], 201)
        self.assertEqual(b.get()[1]['looks'], [])
        self.assertEqual(b.request('favorite', {'id': look_id, 'favorite': False})[0], 404)
        self.assertEqual(b.request('delete-look', {'id': pair_id})[0], 404)
        self.assertEqual(len(a.get()[1]['looks']), 2)
        self.assertEqual(a.request('delete-look', {'id': pair_id})[0], 200)
        self.assertEqual(a.request('delete-look', {'id': pair_id})[0], 404)
        self.assertEqual(len(a.get()[1]['looks']), 1)

        old_session = Client()
        self.assertEqual(old_session.request('login', {'email': email, 'password': password})[0], 200)
        new_password = 'Alterada!456'
        self.assertEqual(a.request('password', {'currentPassword': 'wrong', 'password': new_password, 'confirm': new_password})[0], 422)
        self.assertEqual(a.request('password', {'currentPassword': password, 'password': new_password, 'confirm': new_password})[0], 200)
        self.assertEqual(old_session.get()[1]['user'], None)
        self.assertIsNotNone(a.get()[1]['user'])
        self.assertEqual(old_session.request('login', {'email': email, 'password': password})[0], 401)
        self.assertEqual(old_session.request('login', {'email': email, 'password': new_password})[0], 200)

        local_mail = Path(__file__).resolve().parents[1] / 'var' / 'emails'
        status, forgotten = a.request('forgot', {'email': email})
        self.assertEqual(status, 200, forgotten)
        self.assertTrue(forgotten['localDelivery'])
        self.assertNotIn('token', forgotten)
        message = next(p.read_text() for p in local_mail.glob('*.txt') if 'Para: ' + email in p.read_text())
        token = re.search(r'token=([a-f0-9]{64})', message).group(1)
        self.assertEqual(a.request('reset', {'token': 'a'*64, 'password': password, 'confirm': password})[0], 422)
        self.assertEqual(a.request('reset', {'token': token, 'password': password, 'confirm': password})[0], 200)
        self.assertEqual(old_session.get()[1]['user'], None)
        self.assertEqual(a.request('reset', {'token': token, 'password': password, 'confirm': password})[0], 422)
        self.assertEqual(a.request('login', {'email': email, 'password': password})[0], 200)
        self.assertEqual(a.request('delete-look', {'id': look_id})[1]['looks'], [])
        self.assertEqual(a.request('logout', {})[1]['user'], None)
        self.assertEqual(a.get()[1]['looks'], [])

if __name__ == '__main__': unittest.main(verbosity=2)
