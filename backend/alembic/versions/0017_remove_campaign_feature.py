"""Remove campaign and campaign application feature.

Revision ID: 0017_remove_campaign_feature
Revises: 0016_user_full_name
"""

from __future__ import annotations

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0017_remove_campaign_feature"
down_revision: str | None = "0016_user_full_name"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.drop_constraint(
        "fk_collaborations_application_id_campaign_applications",
        "collaborations",
        type_="foreignkey",
    )
    op.drop_constraint(
        "fk_collaborations_campaign_id_campaigns",
        "collaborations",
        type_="foreignkey",
    )
    op.drop_constraint(
        "uq_collaborations_application_id",
        "collaborations",
        type_="unique",
    )
    op.drop_column("collaborations", "application_id")
    op.drop_column("collaborations", "campaign_id")

    op.drop_table("campaign_applications")
    op.drop_table("campaigns")

    postgresql.ENUM(name="application_status_enum").drop(
        op.get_bind(), checkfirst=True
    )
    postgresql.ENUM(name="campaign_status_enum").drop(
        op.get_bind(), checkfirst=True
    )
    postgresql.ENUM(name="campaign_type_enum").drop(
        op.get_bind(), checkfirst=True
    )

    op.execute("DELETE FROM reports WHERE target_type = 'campaign'")
    op.execute("ALTER TABLE reports ALTER COLUMN target_type TYPE varchar(20)")
    postgresql.ENUM(name="report_target_type_enum").drop(
        op.get_bind(), checkfirst=True
    )
    op.execute(
        "CREATE TYPE report_target_type_enum AS ENUM ('user')"
    )
    op.execute(
        "ALTER TABLE reports ALTER COLUMN target_type "
        "TYPE report_target_type_enum "
        "USING target_type::report_target_type_enum"
    )


def downgrade() -> None:
    op.execute("ALTER TABLE reports ALTER COLUMN target_type TYPE varchar(20)")
    postgresql.ENUM(name="report_target_type_enum").drop(
        op.get_bind(), checkfirst=True
    )
    op.execute(
        "CREATE TYPE report_target_type_enum AS ENUM ('user', 'campaign')"
    )
    op.execute(
        "ALTER TABLE reports ALTER COLUMN target_type "
        "TYPE report_target_type_enum "
        "USING target_type::report_target_type_enum"
    )
