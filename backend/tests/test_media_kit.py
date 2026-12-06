from __future__ import annotations

import httpx
import pytest

JPEG_HEADER = b"\xff\xd8\xff\xe0" + b"\x00" * 20


@pytest.mark.asyncio
async def test_public_media_kit_slug_privacy_and_one_time_edit(
    client: httpx.AsyncClient,
    creator_user: dict,
) -> None:
    headers = creator_user["auth_header"]
    uploaded = await client.post(
        "/api/v1/files/profile-image",
        files={
            "file": (
                "creator.jpg",
                JPEG_HEADER + b"\x00" * 1024,
                "image/jpeg",
            )
        },
        headers=headers,
    )
    assert uploaded.status_code == 201, uploaded.text

    updated = await client.patch(
        "/api/v1/me/profile",
        json={
            "avatar_file_id": uploaded.json()["id"],
            "display_name": "Asha Rao",
            "bio": "A beauty creator sharing skincare work.",
            "city": "Mumbai",
            "state": "Maharashtra",
            "niches": ["skincare"],
            "languages": ["Hindi"],
            "does_ugc": True,
            "starting_rate_paise": 250_000,
            "social_handles": [
                {"platform": "Instagram", "handle": "@asha", "unverified": True}
            ],
            "portfolio_links": [
                {"label": "Portfolio", "url": "https://example.com/asha-work"}
            ],
        },
        headers=headers,
    )
    assert updated.status_code == 200, updated.text
    creator = updated.json()["creator"]
    assert creator["profile_completion"] == {
        "percent": 100,
        "missing_items": [],
        "is_complete": True,
    }
    assert creator["public_profile_enabled"] is True
    assert creator["slug"] == "asha-rao"

    public = await client.get(f"/api/v1/creators/by-slug/{creator['slug']}")
    assert public.status_code == 200, public.text
    body = public.json()
    assert body["starting_rate_paise"] is None
    assert "email" not in body
    assert "user_id" not in body

    changed = await client.patch(
        "/api/v1/me/profile/slug",
        json={"slug": "asha-creator"},
        headers=headers,
    )
    assert changed.status_code == 200, changed.text
    assert changed.json()["slug"] == "asha-creator"
    assert changed.json()["slug_edited"] is True

    second_change = await client.patch(
        "/api/v1/me/profile/slug",
        json={"slug": "asha-creator-two"},
        headers=headers,
    )
    assert second_change.status_code == 409

    hidden = await client.patch(
        "/api/v1/me/profile",
        json={"public_profile_enabled": False},
        headers=headers,
    )
    assert hidden.status_code == 200, hidden.text
    assert (
        await client.get("/api/v1/creators/by-slug/asha-creator")
    ).status_code == 404

    shown = await client.patch(
        "/api/v1/me/profile",
        json={"public_profile_enabled": True, "show_starting_rate": True},
        headers=headers,
    )
    assert shown.status_code == 200, shown.text
    public_again = await client.get("/api/v1/creators/by-slug/asha-creator")
    assert public_again.status_code == 200, public_again.text
    assert public_again.json()["starting_rate_paise"] == 250_000
