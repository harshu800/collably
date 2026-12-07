"""preserve visibility for creators who were already public

Revision ID: 0015_preserve_existing_public_creators
Revises: 0014_founding_creator_fields
Create Date: 2026-12-07 10:50:00.000000
"""

from __future__ import annotations

import re
from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "0015_preserve_existing_public_creators"
down_revision: str | None = "0014_founding_creator_fields"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def _slug_base(display_name: str | None) -> str:
    value = re.sub(r"[^a-z0-9]+", "-", (display_name or "").lower()).strip("-")
    return value[:120].strip("-") or "creator"


def upgrade() -> None:
    connection = op.get_bind()
    existing_public_profiles = connection.execute(
        sa.text(
            "SELECT id, display_name, slug "
            "FROM creator_profiles "
            "WHERE is_onboarded = TRUE "
            "ORDER BY created_at, id"
        )
    ).mappings().all()

    for profile in existing_public_profiles:
        slug = profile["slug"]
        if slug is None:
            base = _slug_base(profile["display_name"])
            for suffix in range(10_000):
                suffix_text = f"-{suffix + 1}" if suffix else ""
                candidate = f"{base[: 120 - len(suffix_text)].rstrip('-')}{suffix_text}"
                exists = connection.execute(
                    sa.text(
                        "SELECT 1 FROM creator_profiles WHERE slug = :slug LIMIT 1"
                    ),
                    {"slug": candidate},
                ).scalar_one_or_none()
                if exists is None:
                    slug = candidate
                    break
            if slug is None:
                raise RuntimeError(
                    f"Could not allocate public slug for creator {profile['id']}."
                )

        connection.execute(
            sa.text(
                "UPDATE creator_profiles "
                "SET public_profile_enabled = TRUE, slug = :slug "
                "WHERE id = :id"
            ),
            {"id": profile["id"], "slug": slug},
        )


def downgrade() -> None:
    # Keep public visibility and slug data on downgrade to avoid unexpectedly
    # hiding legacy profiles or invalidating links already shared.
    pass
