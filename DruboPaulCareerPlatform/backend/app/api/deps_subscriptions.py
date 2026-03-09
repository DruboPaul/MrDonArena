from fastapi import Depends
from app.api.deps import get_current_user
from app.models.models import User

def check_subscription_limit(
    current_user: User = Depends(get_current_user),
):
    """
    No-op for personal platform. All features are unlimited.
    """
    return True
