"""Profile service — the single writer for creator + brand profile state.

Also owns the "mark onboarded if the required fields are now set" check so
the frontend has a single source of truth for the onboarding gate.
"""

from __future__ import annotations

import re
import uuid
from datetime import UTC, datetime
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.constants import FOUNDING_LIMIT
from app.models.brand_profile import BrandProfile
from app.models.creator_profile import CreatorProfile
from app.models.user import User, UserRole
from app.services.profile_completion import get_profile_completion

# Minimum fields a creator must fill in before :attr:`is_onboarded` can flip.
CREATOR_REQUIRED_FIELDS: tuple[str, ...] = (
    "display_name",
    "bio",
    "city",
)
BRAND_REQUIRED_FIELDS: tuple[str, ...] = (
    "company_name",
    "industry",
    "contact_name",
    "contact_email",
)


# ---------------------------------------------------------------------------
# Lookup helpers
# ---------------------------------------------------------------------------


async def get_or_create_creator_profile(
    session: AsyncSession,
    *,
    user: User,
) -> CreatorProfile:
    stmt = select(CreatorProfile).where(CreatorProfile.user_id == user.id)
    row = (await session.execute(stmt)).scalar_one_or_none()
    if row is not None:
        return row
    row = CreatorProfile(user_id=user.id)
    session.add(row)
    await session.flush()
    return row


async def get_or_create_brand_profile(
    session: AsyncSession,
    *,
    user: User,
) -> BrandProfile:
    stmt = select(BrandProfile).where(BrandProfile.user_id == user.id)
    row = (await session.execute(stmt)).scalar_one_or_none()
    if row is not None:
        return row
    row = BrandProfile(user_id=user.id)
    session.add(row)
    await session.flush()
    return row


async def get_creator_profile_by_id(
    session: AsyncSession,
    *,
    creator_id: uuid.UUID,
) -> CreatorProfile | None:
    return await session.get(CreatorProfile, creator_id)


async def get_brand_profile_by_id(
    session: AsyncSession,
    *,
    brand_id: uuid.UUID,
) -> BrandProfile | None:
    return await session.get(BrandProfile, brand_id)


# ---------------------------------------------------------------------------
# Mutations
# ---------------------------------------------------------------------------


def _apply_patch(instance: Any, data: dict[str, Any]) -> None:
    for key, value in data.items():
        if hasattr(instance, key):
            setattr(instance, key, value)


async def update_creator_profile(
    session: AsyncSession,
    *,
    user: User,
    patch: dict[str, Any],
) -> CreatorProfile:
    profile = await get_or_create_creator_profile(session, user=user)
    profile = (
        await session.execute(
            select(CreatorProfile)
            .where(CreatorProfile.id == profile.id)
            .with_for_update()
        )
    ).scalar_one()
    was_complete = get_profile_completion(profile)["is_complete"]
    was_complete = get_profile_completion(profile)["is_complete"]
    _apply_patch(profile, patch)
    _maybe_mark_creator_onboarded(profile)
    completion = get_profile_completion(profile)
    if patch.get("public_profile_enabled") is True and not completion["is_complete"]:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Complete your creator profile before making it public.",
        )
    if (
        not was_complete
        and completion["is_complete"]
        and profile.profile_completed_at is None
    ):
        profile.profile_completed_at = datetime.now(UTC)
        if "public_profile_enabled" not in patch:
            profile.public_profile_enabled = True
        if profile.slug is None:
            await _assign_creator_slug(session, profile)
        await _award_founding_creator(session, profile)
    await session.flush()
    await session.refresh(profile)
    return profile


def _slug_base(display_name: str | None) -> str:
    value = re.sub(r"[^a-z0-9]+", "-", (display_name or "").lower()).strip("-")
    return value[:120].strip("-") or "creator"


async def _assign_creator_slug(
    session: AsyncSession,
    profile: CreatorProfile,
) -> None:
    base = _slug_base(profile.display_name)
    for suffix in range(10_000):
        suffix_text = f"-{suffix + 1}" if suffix else ""
        candidate = f"{base[: 120 - len(suffix_text)].rstrip('-')}{suffix_text}"
        try:
            async with session.begin_nested():
                profile.slug = candidate
                await session.flush()
        except IntegrityError:
            profile.slug = None
            continue
        return
    raise RuntimeError("Could not allocate a unique creator profile slug.")


async def update_creator_slug(
    session: AsyncSession,
    *,
    user: User,
    slug: str,
) -> CreatorProfile:
    profile = await get_or_create_creator_profile(session, user=user)
    profile = (
        await session.execute(
            select(CreatorProfile)
            .where(CreatorProfile.id == profile.id)
            .with_for_update()
        )
    ).scalar_one()
    if profile.profile_completed_at is None:
        raise ValueError("Complete your creator profile before editing its public URL.")
    if profile.slug == slug:
        return profile
    if profile.slug_edited:
        raise ValueError("Your public URL can only be edited once.")

    try:
        async with session.begin_nested():
            profile.slug = slug
            profile.slug_edited = True
            await session.flush()
    except IntegrityError as exc:
        raise ValueError("That public URL is already in use.") from exc
    await session.refresh(profile)
    return profile


async def _award_founding_creator(
    session: AsyncSession,
    profile: CreatorProfile,
) -> None:
    """Assign one of the first 100 slots, retrying concurrent unique conflicts."""

    if profile.founding_number is not None:
        return

    for _ in range(FOUNDING_LIMIT):
        try:
            async with session.begin_nested():
                awarded_count = int(
                    (
                        await session.execute(
                            select(func.count())
                            .select_from(CreatorProfile)
                            .where(CreatorProfile.founding_number.is_not(None))
                        )
                    ).scalar_one()
                )
                if awarded_count >= FOUNDING_LIMIT:
                    return

                now = datetime.now(UTC)
                profile.founding_number = awarded_count + 1
                profile.is_founding_creator = True
                profile.founding_awarded_at = now
                await session.flush()
        except IntegrityError:
            # The only write in this savepoint is the unique founding-number
            # assignment. SQLAlchemy/asyncpg expose conflict details at
            # different wrapper levels, so retry all integrity conflicts here.
            profile.founding_number = None
            profile.is_founding_creator = False
            profile.founding_awarded_at = None
            continue
        else:
            return


async def update_brand_profile(
    session: AsyncSession,
    *,
    user: User,
    patch: dict[str, Any],
) -> BrandProfile:
    profile = await get_or_create_brand_profile(session, user=user)
    _apply_patch(profile, patch)
    _maybe_mark_brand_onboarded(profile)
    await session.flush()
    await session.refresh(profile)
    return profile


# ---------------------------------------------------------------------------
# Onboarding completeness
# ---------------------------------------------------------------------------


def _missing_creator_fields(profile: CreatorProfile) -> list[str]:
    missing: list[str] = []
    for field in CREATOR_REQUIRED_FIELDS:
        value = getattr(profile, field, None)
        if not value:
            missing.append(field)
    # Must choose at least one of the capability flags.
    if not (profile.does_ugc or profile.does_influencer):
        missing.append("does_ugc_or_does_influencer")
    return missing


def _missing_brand_fields(profile: BrandProfile) -> list[str]:
    missing: list[str] = []
    for field in BRAND_REQUIRED_FIELDS:
        value = getattr(profile, field, None)
        if not value:
            missing.append(field)
    return missing


def _maybe_mark_creator_onboarded(profile: CreatorProfile) -> None:
    if not _missing_creator_fields(profile):
        profile.is_onboarded = True


def _maybe_mark_brand_onboarded(profile: BrandProfile) -> None:
    if not _missing_brand_fields(profile):
        profile.is_onboarded = True


async def complete_onboarding(
    session: AsyncSession,
    *,
    user: User,
) -> tuple[bool, list[str]]:
    """Return ``(is_onboarded, missing_fields)`` for the caller's profile."""

    if user.role == UserRole.creator:
        profile = await get_or_create_creator_profile(session, user=user)
        missing = _missing_creator_fields(profile)
        if not missing:
            profile.is_onboarded = True
        await session.flush()
        return profile.is_onboarded, missing
    if user.role == UserRole.brand:
        profile = await get_or_create_brand_profile(session, user=user)
        missing = _missing_brand_fields(profile)
        if not missing:
            profile.is_onboarded = True
        await session.flush()
        return profile.is_onboarded, missing
    # Admin has no profile — always "onboarded" for the UI.
    return True, []
