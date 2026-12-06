from types import SimpleNamespace

from app.services.profile_completion import get_profile_completion


def _profile(**overrides: object) -> SimpleNamespace:
    values: dict[str, object] = {
        "avatar_file_id": "profile-photo-id",
        "display_name": "Asha Rao",
        "bio": "Beauty creator.",
        "niches": ["skincare"],
        "languages": ["Hindi"],
        "social_handles": [{"platform": "Instagram", "handle": "@asha"}],
        "portfolio_links": [{"label": "Work", "url": "https://example.com"}],
    }
    values.update(overrides)
    return SimpleNamespace(**values)


def test_complete_profile_has_no_missing_items() -> None:
    assert get_profile_completion(_profile()) == {
        "percent": 100,
        "missing_items": [],
        "is_complete": True,
    }


def test_completion_requires_nonblank_instagram_and_profile_fields() -> None:
    result = get_profile_completion(
        _profile(
            display_name=" ",
            social_handles=[{"platform": "YouTube", "handle": "@asha"}],
            portfolio_links=[],
        )
    )

    assert result["percent"] == 57
    assert result["missing_items"] == [
        "Add your display name",
        "Add your Instagram handle",
        "Add at least one portfolio link",
    ]
    assert result["is_complete"] is False
