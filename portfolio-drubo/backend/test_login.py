import http.client
import json

def verify_login():
    conn = http.client.HTTPConnection('localhost', 8000)
    headers = {'Content-type': 'application/json'}
    payload = json.dumps({
        'email': 'pdrubo064@gmail.com', 
        'password': 'admin'
    })
    
    # Correct endpoint from app/main.py: prefix='/v1/admin' + router='login' -> /v1/admin/login
    conn.request('POST', '/v1/admin/login', payload, headers)
    
    resp = conn.getresponse()
    print(f"Status Code: {resp.status}")
    print(f"Response: {resp.read().decode()}")

if __name__ == "__main__":
    verify_login()
