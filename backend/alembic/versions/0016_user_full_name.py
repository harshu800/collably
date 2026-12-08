"""store Clerk user names

Revision ID: 0016_user_full_name
Revises: 0015_preserve_public_creators
Create Date: 2026-12-07 22:30:00.000000
"""

from __future__ import annotations

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "0016_user_full_name"
down_revision: str | None = "0015_preserve_public_creators"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column("users", sa.Column("full_name", sa.String(length=200), nullable=True))


def downgrade() -> None:
    op.drop_column("users", "full_name")
