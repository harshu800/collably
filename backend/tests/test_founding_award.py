from __future__ import annotations

import asyncio
import secrets
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest
from sqlalchemy import delete, select

from app.db.session import get_sessionmaker
from app.models.creator_profile import CreatorProfile
from app.models.file import File, FileVisibility
from app.models.user import User, UserRole
from app.services.profile_service import (
    FOUNDING_LIMIT,
    _award_founding_creator,
    update_creator_profile,
)


@pytest.mark.asyncio
async def test_existing_founding_number_is_not_reassigned() -> None:
    profile = SimpleNamespace(founding_number=17)
    session = AsyncMock()

    await _award_founding_creator(session, profile)

    session.begin_nested.assert_not_called()


@pytest.mark.asyncio
async def test_105_simultaneous_profile_completions_award_exactly_100_slots(
    _setup_database,
) -> None:
    session_factory = get_sessionmaker()
    prefix = f"founding-race-{secrets.token_hex(5)}"
    saved_founders: list[tuple[object, int | None, bool, object]] = []
    user_ids = []
    file_id = None

    async with session_factory() as session:
        existing = (
            await session.execute(
                select(CreatorProfile).where(
                    CreatorProfile.founding_number.is_not(None)
                )
            )
        ).scalars().all()
        for profile in existing:
            saved_founders.append(
                (
                    profile.id,
                    profile.founding_number,
                    profile.is_founding_creator,
                    profile.founding_awarded_at,
                )
            )
            profile.founding_number = None
            profile.is_founding_creator = False
            profile.founding_awarded_at = None

        users = [
            User(
                email=f"{prefix}-{index}@example.test",
                clerk_user_id=f"{prefix}-{index}",
                role=UserRole.creator,
                is_active=True,
            )
            for index in range(105)
        ]
        session.add_all(users)
        await session.flush()
        user_ids = [user.id for user in users]
        avatar = File(
            owner_user_id=user_ids[0],
            storage_key=f"{prefix}/avatar.jpg",
            content_type="image/jpeg",
            size_bytes=1,
            original_filename="avatar.jpg",
            visibility=FileVisibility.public,
        )
        session.add(avatar)
        await session.flush()
        file_id = avatar.id
        await session.commit()

    async def complete_profile(index: int) -> None:
        async with checkout_limit:
            async with session_factory() as session:
                user = await session.get(User, user_ids[index])
                assert user is not None
                await update_creator_profile(
                    session,
                    user=user,
                    patch={
                        "display_name": f"Race Creator {index}",
                        "bio": "A complete creator profile.",
                        "city": "Mumbai",
                        "does_ugc": True,
                        "niches": ["beauty"],
                        "languages": ["English"],
                        "avatar_file_id": file_id,
                        "social_handles": [
                            {"platform": "Instagram", "handle": f"@race{index}"}
                        ],
                        "portfolio_links": [
                            {"label": "Portfolio", "url": "https://example.test/work"}
                        ],
                    },
                )
                await session.commit()

    checkout_limit = asyncio.Semaphore(15)

    try:
        await asyncio.gather(*(complete_profile(index) for index in range(105)))

        async with session_factory() as session:
            awarded = (
                await session.execute(
                    select(CreatorProfile.founding_number)
                    .join(User, User.id == CreatorProfile.user_id)
                    .where(User.clerk_user_id.startswith(prefix))
                    .where(CreatorProfile.founding_number.is_not(None))
                )
            ).scalars().all()
            assert len(awarded) == FOUNDING_LIMIT
            assert sorted(awarded) == list(range(1, FOUNDING_LIMIT + 1))
            assert len(set(awarded)) == FOUNDING_LIMIT
    finally:
        async with session_factory() as session:
            await session.execute(
                delete(User).where(User.clerk_user_id.startswith(prefix))
            )
            for profile_id, number, is_founding_creator, awarded_at in saved_founders:
                profile = await session.get(CreatorProfile, profile_id)
                if profile is not None:
                    profile.founding_number = number
                    profile.is_founding_creator = is_founding_creator
                    profile.founding_awarded_at = awarded_at
            await session.commit()
