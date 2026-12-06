"""add founding creator and campaign early access fields

Revision ID: 0014_founding_creator_fields
Revises: 0013_brand_public_profile_fields
Create Date: 2026-12-06 11:50:00.000000
"""

from __future__ import annotations

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "0014_founding_creator_fields"
down_revision: str | None = "0013_brand_public_profile_fields"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column(
        "creator_profiles",
        sa.Column(
            "is_founding_creator",
            sa.Boolean(),
            server_default=sa.false(),
            nullable=False,
        ),
    )
    op.add_column(
        "creator_profiles",
        sa.Column("founding_number", sa.Integer(), nullable=True),
    )
    op.create_check_constraint(
        "ck_creator_profiles_founding_number_range",
        "creator_profiles",
        "founding_number IS NULL OR founding_number BETWEEN 1 AND 100",
    )
    op.create_unique_constraint(
        "uq_creator_profiles_founding_number",
        "creator_profiles",
        ["founding_number"],
    )
    op.add_column(
        "creator_profiles",
        sa.Column("founding_awarded_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.add_column(
        "creator_profiles",
        sa.Column("profile_completed_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.add_column(
        "creator_profiles",
        sa.Column("slug", sa.String(length=120), nullable=True),
    )
    op.create_unique_constraint(
        "uq_creator_profiles_slug",
        "creator_profiles",
        ["slug"],
    )
    op.add_column(
        "creator_profiles",
        sa.Column(
            "slug_edited",
            sa.Boolean(),
            server_default=sa.false(),
            nullable=False,
        ),
    )
    op.add_column(
        "creator_profiles",
        sa.Column(
            "public_profile_enabled",
            sa.Boolean(),
            server_default=sa.false(),
            nullable=False,
        ),
    )
    op.add_column(
        "creator_profiles",
        sa.Column(
            "show_starting_rate",
            sa.Boolean(),
            server_default=sa.false(),
            nullable=False,
        ),
    )
    op.add_column(
        "campaigns",
        sa.Column("early_access_until", sa.DateTime(timezone=True), nullable=True),
    )


def downgrade() -> None:
    op.drop_column("campaigns", "early_access_until")
    op.drop_column("creator_profiles", "show_starting_rate")
    op.drop_column("creator_profiles", "public_profile_enabled")
    op.drop_column("creator_profiles", "slug_edited")
    op.drop_constraint("uq_creator_profiles_slug", "creator_profiles", type_="unique")
    op.drop_column("creator_profiles", "slug")
    op.drop_column("creator_profiles", "profile_completed_at")
    op.drop_column("creator_profiles", "founding_awarded_at")
    op.drop_constraint(
        "uq_creator_profiles_founding_number",
        "creator_profiles",
        type_="unique",
    )
    op.drop_constraint(
        "ck_creator_profiles_founding_number_range",
        "creator_profiles",
        type_="check",
    )
    op.drop_column("creator_profiles", "founding_number")
    op.drop_column("creator_profiles", "is_founding_creator")
