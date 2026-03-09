import requests

BACKEND_URL = "http://localhost:8000/api/v1"

def test_admin_access():
    print("🔑 Attempting to login as admin...")
    login_data = {
        "username": "admin@example.com",
        "password": "drubothedon@18208012@"
    }
    
    try:
        # 1. Login
        response = requests.post(
            f"{BACKEND_URL}/login/access-token", 
            data=login_data,
            headers={"Content-Type": "application/x-www-form-urlencoded"}
        )
        response.raise_for_status()
        token = response.data()["access_token"] if hasattr(response, 'data') else response.json()["access_token"]
        print("✅ Login successful. Token obtained.")
        
        # 2. Access Admin Settings
        headers = {"Authorization": f"Bearer {token}"}
        settings_res = requests.get(f"{BACKEND_URL}/admin/settings", headers=headers)
        settings_res.raise_for_status()
        print("✅ Admin Settings retrieved successfully:")
        print(settings_res.json())
        
        # 3. Access Admin Plans
        plans_res = requests.get(f"{BACKEND_URL}/admin/plans", headers=headers)
        plans_res.raise_for_status()
        print(f"✅ Admin Plans retrieved successfully ({len(plans_res.json())} plans).")
        
    except Exception as e:
        print(f"❌ Test Failed: {e}")
        if hasattr(e, 'response') and e.response is not None:
            print(f"Status Code: {e.response.status_code}")
            print(f"Response: {e.response.text}")

if __name__ == "__main__":
    test_admin_access()
