"""Public information about the Founding Creator program."""

from fastapi import APIRouter, Depends, Response
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.constants import FOUNDING_LIMIT
from app.db.session import get_db
from app.models.creator_profile import CreatorProfile

router = APIRouter(prefix="/founding", tags=["founding creators"])


@router.get("/spots-left")
async def founding_spots_left(
    response: Response,
    db: AsyncSession = Depends(get_db),
) -> dict[str, int]:
    awarded = int(
        (
            await db.execute(
                select(func.count())
                .select_from(CreatorProfile)
                .where(CreatorProfile.founding_number.is_not(None))
            )
        ).scalar_one()
    )
    response.headers["Cache-Control"] = "public, max-age=60, stale-while-revalidate=300"
    return {"spots_left": max(FOUNDING_LIMIT - awarded, 0), "limit": FOUNDING_LIMIT}
