"""compatibility link for databases that recorded the original revision ID

Revision ID: 0015_preserve_existing_public_creators
Revises: 0015_preserve_public_creators
Create Date: 2026-12-07 10:50:00.000000
"""

from __future__ import annotations

from collections.abc import Sequence

revision: str = "0015_preserve_existing_public_creators"
down_revision: str | None = "0015_preserve_public_creators"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
