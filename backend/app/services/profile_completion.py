"""Canonical creator profile completion checks."""

from __future__ import annotations

from typing import Any

from app.models.creator_profile import CreatorProfile

PROFILE_COMPLETION_ITEMS: tuple[tuple[str, str], ...] = (
    ("profile_photo", "Add a profile photo"),
    ("display_name", "Add your display name"),
    ("bio", "Add a short bio"),
    ("niche", "Choose at least one niche"),
    ("language", "Choose at least one language"),
    ("instagram", "Add your Instagram handle"),
    ("portfolio", "Add at least one portfolio link"),
)


def get_profile_completion(profile: CreatorProfile) -> dict[str, Any]:
    """Return completion percentage, missing item labels, and completion state."""

    instagram_present = any(
        str(social.get("platform", "")).strip().lower() == "instagram"
        and bool(str(social.get("handle", "")).strip())
        for social in (profile.social_handles or [])
        if isinstance(social, dict)
    )
    requirements = {
        "profile_photo": bool(profile.avatar_file_id),
        "display_name": bool((profile.display_name or "").strip()),
        "bio": bool((profile.bio or "").strip()),
        "niche": any(str(value).strip() for value in profile.niches or []),
        "language": any(str(value).strip() for value in profile.languages or []),
        "instagram": instagram_present,
        "portfolio": bool(profile.portfolio_links),
    }
    missing_items = [
        label
        for key, label in PROFILE_COMPLETION_ITEMS
        if not requirements[key]
    ]
    completed_count = len(PROFILE_COMPLETION_ITEMS) - len(missing_items)
    return {
        "percent": round(completed_count / len(PROFILE_COMPLETION_ITEMS) * 100),
        "missing_items": missing_items,
        "is_complete": not missing_items,
    }
