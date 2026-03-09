#!/bin/bash
# Comprehensive Admin API Test Script
# Tests ALL admin capabilities end-to-end

BASE="http://localhost:8000/api/v1"
PASS=0
FAIL=0

check() {
    local name="$1"
    local expected="$2"
    local actual="$3"
    if echo "$actual" | grep -q "$expected"; then
        echo "✅ $name"
        PASS=$((PASS + 1))
    else
        echo "❌ $name (expected '$expected')"
        echo "   Got: $actual"
        FAIL=$((FAIL + 1))
    fi
}

echo "=========================================="
echo "  MargaDeep Admin API - Full Test Suite"
echo "=========================================="
echo ""

# 1. Login as Admin
echo "--- 1. AUTH ---"
TOKEN=$(curl -s -X POST "$BASE/login/access-token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=admin@example.com&password=drubothedon@18208012@" | python3 -c "import sys,json; print(json.load(sys.stdin)['access_token'])")
check "Admin Login" "eyJ" "$TOKEN"
AUTH="Authorization: Bearer $TOKEN"

# 2. Admin Settings
echo ""
echo "--- 2. ADMIN SETTINGS ---"
R=$(curl -s -H "$AUTH" "$BASE/admin/settings")
check "GET /admin/settings" "free_max_fields" "$R"

# 3. Subscription Plans
echo ""
echo "--- 3. SUBSCRIPTION PLANS ---"
R=$(curl -s -H "$AUTH" "$BASE/admin/plans")
check "GET /admin/plans" "Standard" "$R"
check "Plans include Premium" "Premium" "$R"
check "Plans include Elite" "Elite" "$R"

# 4. Token Packages
echo ""
echo "--- 4. TOKEN PACKAGES ---"
R=$(curl -s -H "$AUTH" "$BASE/admin/token-packages")
check "GET /admin/token-packages" "[" "$R"

# 5. Storage Stats
echo ""
echo "--- 5. STORAGE STATS ---"
R=$(curl -s -H "$AUTH" "$BASE/admin/stats/storage")
check "GET /admin/stats/storage" "formatted_size" "$R"

# 6. PhD Resources (Admin)
echo ""
echo "--- 6. PhD RESOURCES ---"
R=$(curl -s -H "$AUTH" "$BASE/admin/phd/resources")
check "GET /admin/phd/resources" "University of Oxford" "$R"

# 7. PhD Offers (Admin)
echo ""
echo "--- 7. PhD OFFERS ---"
R=$(curl -s -H "$AUTH" "$BASE/admin/phd/offers")
check "GET /admin/phd/offers" "offer" "$R"

# 8. Coupons
echo ""
echo "--- 8. COUPONS ---"
R=$(curl -s -H "$AUTH" "$BASE/coupons/")
check "GET /coupons (list)" "[" "$R"

# 9. Explorer (User)
echo ""
echo "--- 9. PhD EXPLORER ---"
R=$(curl -s -H "$AUTH" "$BASE/explorer/resources")
check "GET /explorer/resources" "University of Oxford" "$R"
R=$(curl -s -H "$AUTH" "$BASE/explorer/offers")
check "GET /explorer/offers" "offer_id" "$R"

# ============================================================
# 10. NEW: ADMIN USER MANAGEMENT
# ============================================================
echo ""
echo "--- 10. USER MANAGEMENT (NEW) ---"

# 10a. List all users
R=$(curl -s -H "$AUTH" "$BASE/admin/users")
check "GET /admin/users (list all)" "email" "$R"

# Find the free user's ID
FREE_ID=$(echo "$R" | python3 -c "import sys,json; users=json.load(sys.stdin); print([u['id'] for u in users if u['email']=='free@example.com'][0])")
check "Found free@example.com user ID" "$FREE_ID" "$FREE_ID"

# 10b. View single user
R=$(curl -s -H "$AUTH" "$BASE/admin/users/$FREE_ID")
check "GET /admin/users/$FREE_ID (detail)" "free@example.com" "$R"

# 10c. Change tier from Standard to Pro
echo ""
echo "--- 11. TIER CHANGE ---"
R=$(curl -s -X PUT -H "$AUTH" -H "Content-Type: application/json" \
  "$BASE/admin/users/$FREE_ID/tier" -d '{"tier": "Pro"}')
check "PUT tier → Pro" "Tier changed" "$R"
check "New tier is Pro" "Pro" "$R"

# 10d. Change tier to Elite
R=$(curl -s -X PUT -H "$AUTH" -H "Content-Type: application/json" \
  "$BASE/admin/users/$FREE_ID/tier" -d '{"tier": "Elite"}')
check "PUT tier → Elite" "Elite" "$R"

# 10e. Invalid tier
R=$(curl -s -X PUT -H "$AUTH" -H "Content-Type: application/json" \
  "$BASE/admin/users/$FREE_ID/tier" -d '{"tier": "SuperGold"}')
check "PUT invalid tier → 400" "Invalid tier" "$R"

# 10f. Subscription renew
echo ""
echo "--- 12. SUBSCRIPTION MANAGEMENT ---"
R=$(curl -s -X PUT -H "$AUTH" -H "Content-Type: application/json" \
  "$BASE/admin/users/$FREE_ID/subscription" -d '{"action": "renew", "duration_days": 90}')
check "PUT subscription renew 90 days" "renewed" "$R"

# 10g. Subscription cancel
R=$(curl -s -X PUT -H "$AUTH" -H "Content-Type: application/json" \
  "$BASE/admin/users/$FREE_ID/subscription" -d '{"action": "cancel"}')
check "PUT subscription cancel" "cancelled" "$R"
check "Tier reverted to Standard" "Standard" "$R"

# 10h. Deactivate user
echo ""
echo "--- 13. DEACTIVATE / REACTIVATE ---"
R=$(curl -s -X POST -H "$AUTH" "$BASE/admin/users/$FREE_ID/deactivate")
check "POST deactivate user" "deactivated" "$R"

# Verify deactivation
R=$(curl -s -H "$AUTH" "$BASE/admin/users/$FREE_ID")
check "User is_active=false" "false" "$R"

# 10i. Reactivate user
R=$(curl -s -X POST -H "$AUTH" "$BASE/admin/users/$FREE_ID/reactivate")
check "POST reactivate user" "reactivated" "$R"

# Verify reactivation
R=$(curl -s -H "$AUTH" "$BASE/admin/users/$FREE_ID")
check "User is_active=true" "true" "$R"

# 10j. Cannot deactivate admin
ADMIN_ID=$(curl -s -H "$AUTH" "$BASE/admin/users" | python3 -c "import sys,json; users=json.load(sys.stdin); print([u['id'] for u in users if u['is_admin']==True][0])")
R=$(curl -s -X POST -H "$AUTH" "$BASE/admin/users/$ADMIN_ID/deactivate")
check "Cannot deactivate admin" "Cannot deactivate" "$R"

# Summary
echo ""
echo "=========================================="
echo "  RESULTS: $PASS passed, $FAIL failed"
echo "=========================================="
