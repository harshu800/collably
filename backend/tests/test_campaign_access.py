import uuid
from datetime import UTC, datetime, timedelta

import httpx
import pytest
from sqlalchemy import select
from sqlalchemy.dialects import postgresql

from app.models.campaign import Campaign
from app.models.creator_profile import CreatorProfile
from app.services.campaign_service import (
    early_access_listing_filter,
    is_campaign_visible_to_creator,
)


def test_early_access_visibility_changes_at_deadline() -> None:
    now = datetime(2026, 12, 6, 12, tzinfo=UTC)
    deadline = now + timedelta(hours=2)

    assert not is_campaign_visible_to_creator(
        early_access_until=deadline,
        is_founding_creator=False,
        now=now,
    )
    assert is_campaign_visible_to_creator(
        early_access_until=deadline,
        is_founding_creator=True,
        now=now,
    )
    assert is_campaign_visible_to_creator(
        early_access_until=deadline,
        is_founding_creator=False,
        now=deadline,
    )
    assert is_campaign_visible_to_creator(
        early_access_until=None,
        is_founding_creator=False,
        now=now,
    )


def test_campaign_query_filter_excludes_early_campaign_for_non_founder() -> None:
    now = datetime(2026, 12, 6, 12, tzinfo=UTC)
    normal_creator_filter = early_access_listing_filter(
        is_founding_creator=False,
        now=now,
    )
    founding_creator_filter = early_access_listing_filter(
        is_founding_creator=True,
        now=now,
    )

    assert normal_creator_filter is not None
    sql = str(
        select(Campaign)
        .where(normal_creator_filter)
        .compile(dialect=postgresql.dialect())
    )
    assert "early_access_until IS NULL" in sql
    assert "early_access_until <=" in sql
    assert founding_creator_filter is None


@pytest.mark.asyncio
async def test_early_campaign_is_hidden_and_unapplyable_for_non_founders(
    client: httpx.AsyncClient,
    db,
    brand_user: dict,
    creator_user: dict,
    second_creator_user: dict,
) -> None:
    creator_profiles = []
    for creator in (creator_user, second_creator_user):
        response = await client.patch(
            "/api/v1/me/profile",
            json={
                "display_name": "Creator",
                "bio": "Bio",
                "city": "Mumbai",
                "does_ugc": True,
            },
            headers=creator["auth_header"],
        )
        assert response.status_code == 200
        creator_profiles.append(response.json()["creator"]["id"])

    await client.patch(
        "/api/v1/me/profile",
        json={
            "company_name": "Beauty Brand",
            "industry": "beauty",
            "contact_name": "Brand Owner",
            "contact_email": "brand@example.com",
        },
        headers=brand_user["auth_header"],
    )
    created = await client.post(
        "/api/v1/campaigns",
        json={
            "title": "Early beauty campaign",
            "type": "ugc",
            "budget_paise": 100_000,
            "deliverable_spec": [
                {"kind": "file", "description": "Video", "quantity": 1}
            ],
        },
        headers=brand_user["auth_header"],
    )
    assert created.status_code == 201, created.text
    campaign_id = created.json()["id"]
    founder = await db.get(CreatorProfile, uuid.UUID(creator_profiles[0]))
    campaign = await db.get(Campaign, uuid.UUID(campaign_id))
    assert founder is not None and campaign is not None
    founder.is_founding_creator = True
    campaign.early_access_until = datetime.now(UTC) + timedelta(hours=1)
    await db.flush()

    founder_campaigns = await client.get(
        "/api/v1/campaigns", headers=creator_user["auth_header"]
    )
    regular_campaigns = await client.get(
        "/api/v1/campaigns", headers=second_creator_user["auth_header"]
    )
    anonymous_campaigns = await client.get("/api/v1/campaigns")
    assert campaign_id in [item["id"] for item in founder_campaigns.json()["items"]]
    assert campaign_id not in [
        item["id"] for item in regular_campaigns.json()["items"]
    ]
    assert campaign_id not in [
        item["id"] for item in anonymous_campaigns.json()["items"]
    ]

    assert (
        await client.get(
            f"/api/v1/campaigns/{campaign_id}",
            headers=second_creator_user["auth_header"],
        )
    ).status_code == 404
    assert (
        await client.get(
            f"/api/v1/campaigns/{campaign_id}",
            headers=creator_user["auth_header"],
        )
    ).status_code == 200
    blocked = await client.post(
        f"/api/v1/campaigns/{campaign_id}/applications",
        json={},
        headers=second_creator_user["auth_header"],
    )
    assert blocked.status_code == 403
    applied = await client.post(
        f"/api/v1/campaigns/{campaign_id}/applications",
        json={},
        headers=creator_user["auth_header"],
    )
    assert applied.status_code == 201, applied.text
