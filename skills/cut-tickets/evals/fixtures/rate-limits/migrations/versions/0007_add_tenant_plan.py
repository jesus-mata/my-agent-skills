"""add tenants.plan

Revision ID: 0007
Revises: 0006
"""
import sqlalchemy as sa
from alembic import op

revision = "0007"
down_revision = "0006"


def upgrade():
    op.add_column("tenants", sa.Column("plan", sa.String(50), nullable=False, server_default="standard"))


def downgrade():
    op.drop_column("tenants", "plan")
