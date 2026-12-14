from coze_coding_dev_sdk.database import Base

from sqlalchemy import BigInteger, Boolean, Column, Date, DateTime, Double, ForeignKeyConstraint, Integer, Numeric, PrimaryKeyConstraint, Table, Text, UniqueConstraint, text
from sqlalchemy.dialects.postgresql import JSONB, OID
from typing import Optional
import datetime
import decimal

from sqlalchemy.orm import Mapped, mapped_column, relationship

class Agents(Base):
    __tablename__ = 'agents'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='agents_pkey'),
        UniqueConstraint('agent_key', name='agents_agent_key_key')
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    agent_key: Mapped[Optional[str]] = mapped_column(Text)
    name: Mapped[Optional[str]] = mapped_column(Text)
    name_zh: Mapped[Optional[str]] = mapped_column(Text)
    description: Mapped[Optional[str]] = mapped_column(Text)
    status: Mapped[Optional[str]] = mapped_column(Text, server_default=text("'active'::text"))
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))

    tasks: Mapped[list['Tasks']] = relationship('Tasks', back_populates='agent')
    agent_runs: Mapped[list['AgentRuns']] = relationship('AgentRuns', back_populates='agent')


class Companies(Base):
    __tablename__ = 'companies'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='companies_pkey'),
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(Text, nullable=False)
    country: Mapped[Optional[str]] = mapped_column(Text)
    website: Mapped[Optional[str]] = mapped_column(Text)
    industry: Mapped[Optional[str]] = mapped_column(Text)
    company_size: Mapped[Optional[str]] = mapped_column(Text)
    business_description: Mapped[Optional[str]] = mapped_column(Text)
    relevant_products: Mapped[Optional[str]] = mapped_column(Text)
    purchasing_potential: Mapped[Optional[int]] = mapped_column(Integer)
    match_grade: Mapped[Optional[str]] = mapped_column(Text)
    score_evidence: Mapped[Optional[dict]] = mapped_column(JSONB)
    contact_person: Mapped[Optional[str]] = mapped_column(Text)
    job_title: Mapped[Optional[str]] = mapped_column(Text)
    business_email: Mapped[Optional[str]] = mapped_column(Text)
    phone: Mapped[Optional[str]] = mapped_column(Text)
    linkedin_url: Mapped[Optional[str]] = mapped_column(Text)
    source_url: Mapped[Optional[str]] = mapped_column(Text)
    last_verified_date: Mapped[Optional[datetime.date]] = mapped_column(Date)
    status: Mapped[Optional[str]] = mapped_column(Text, server_default=text("'new'::text"))
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))

    contacts: Mapped[list['Contacts']] = relationship('Contacts', back_populates='company')
    opportunities: Mapped[list['Opportunities']] = relationship('Opportunities', back_populates='company')
    quotations: Mapped[list['Quotations']] = relationship('Quotations', back_populates='company')
    emails: Mapped[list['Emails']] = relationship('Emails', back_populates='company')
    orders: Mapped[list['Orders']] = relationship('Orders', back_populates='company')


class HealthCheck(Base):
    __tablename__ = 'health_check'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='health_check_pkey'),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    updated_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))


t_pg_stat_statements = Table(
    'pg_stat_statements', Base.metadata,
    Column('userid', OID),
    Column('dbid', OID),
    Column('toplevel', Boolean),
    Column('queryid', BigInteger),
    Column('query', Text),
    Column('plans', BigInteger),
    Column('total_plan_time', Double(53)),
    Column('min_plan_time', Double(53)),
    Column('max_plan_time', Double(53)),
    Column('mean_plan_time', Double(53)),
    Column('stddev_plan_time', Double(53)),
    Column('calls', BigInteger),
    Column('total_exec_time', Double(53)),
    Column('min_exec_time', Double(53)),
    Column('max_exec_time', Double(53)),
    Column('mean_exec_time', Double(53)),
    Column('stddev_exec_time', Double(53)),
    Column('rows', BigInteger),
    Column('shared_blks_hit', BigInteger),
    Column('shared_blks_read', BigInteger),
    Column('shared_blks_dirtied', BigInteger),
    Column('shared_blks_written', BigInteger),
    Column('local_blks_hit', BigInteger),
    Column('local_blks_read', BigInteger),
    Column('local_blks_dirtied', BigInteger),
    Column('local_blks_written', BigInteger),
    Column('temp_blks_read', BigInteger),
    Column('temp_blks_written', BigInteger),
    Column('shared_blk_read_time', Double(53)),
    Column('shared_blk_write_time', Double(53)),
    Column('local_blk_read_time', Double(53)),
    Column('local_blk_write_time', Double(53)),
    Column('temp_blk_read_time', Double(53)),
    Column('temp_blk_write_time', Double(53)),
    Column('wal_records', BigInteger),
    Column('wal_fpi', BigInteger),
    Column('wal_bytes', Numeric),
    Column('jit_functions', BigInteger),
    Column('jit_generation_time', Double(53)),
    Column('jit_inlining_count', BigInteger),
    Column('jit_inlining_time', Double(53)),
    Column('jit_optimization_count', BigInteger),
    Column('jit_optimization_time', Double(53)),
    Column('jit_emission_count', BigInteger),
    Column('jit_emission_time', Double(53)),
    Column('jit_deform_count', BigInteger),
    Column('jit_deform_time', Double(53)),
    Column('stats_since', DateTime(True)),
    Column('minmax_stats_since', DateTime(True))
)


t_pg_stat_statements_info = Table(
    'pg_stat_statements_info', Base.metadata,
    Column('dealloc', BigInteger),
    Column('stats_reset', DateTime(True))
)


class Products(Base):
    __tablename__ = 'products'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='products_pkey'),
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(Text, nullable=False)
    category: Mapped[Optional[str]] = mapped_column(Text)
    hs_code: Mapped[Optional[str]] = mapped_column(Text)
    description: Mapped[Optional[str]] = mapped_column(Text)
    specs: Mapped[Optional[dict]] = mapped_column(JSONB)
    image_url: Mapped[Optional[str]] = mapped_column(Text)
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))
    updated_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))

    competitors: Mapped[list['Competitors']] = relationship('Competitors', back_populates='product')
    market_opportunities: Mapped[list['MarketOpportunities']] = relationship('MarketOpportunities', back_populates='product')
    market_researches: Mapped[list['MarketResearches']] = relationship('MarketResearches', back_populates='product')
    marketing_contents: Mapped[list['MarketingContents']] = relationship('MarketingContents', back_populates='product')
    quotations: Mapped[list['Quotations']] = relationship('Quotations', back_populates='product')


class Workflows(Base):
    __tablename__ = 'workflows'
    __table_args__ = (
        PrimaryKeyConstraint('id', name='workflows_pkey'),
        UniqueConstraint('workflow_key', name='workflows_workflow_key_key')
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    workflow_key: Mapped[Optional[str]] = mapped_column(Text)
    name: Mapped[Optional[str]] = mapped_column(Text)
    name_zh: Mapped[Optional[str]] = mapped_column(Text)
    description: Mapped[Optional[str]] = mapped_column(Text)
    status: Mapped[Optional[str]] = mapped_column(Text, server_default=text("'active'::text"))
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))

    workflow_runs: Mapped[list['WorkflowRuns']] = relationship('WorkflowRuns', back_populates='workflow')


class Competitors(Base):
    __tablename__ = 'competitors'
    __table_args__ = (
        ForeignKeyConstraint(['product_id'], ['products.id'], name='competitors_product_id_fkey'),
        PrimaryKeyConstraint('id', name='competitors_pkey')
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    product_id: Mapped[Optional[int]] = mapped_column(BigInteger)
    country: Mapped[Optional[str]] = mapped_column(Text)
    name: Mapped[Optional[str]] = mapped_column(Text)
    website: Mapped[Optional[str]] = mapped_column(Text)
    product_info: Mapped[Optional[str]] = mapped_column(Text)
    price_info: Mapped[Optional[str]] = mapped_column(Text)
    features: Mapped[Optional[str]] = mapped_column(Text)
    market_position: Mapped[Optional[str]] = mapped_column(Text)
    advantages: Mapped[Optional[str]] = mapped_column(Text)
    weaknesses: Mapped[Optional[str]] = mapped_column(Text)
    opportunities: Mapped[Optional[str]] = mapped_column(Text)
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))

    product: Mapped[Optional['Products']] = relationship('Products', back_populates='competitors')


class Contacts(Base):
    __tablename__ = 'contacts'
    __table_args__ = (
        ForeignKeyConstraint(['company_id'], ['companies.id'], name='contacts_company_id_fkey'),
        PrimaryKeyConstraint('id', name='contacts_pkey')
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    company_id: Mapped[Optional[int]] = mapped_column(BigInteger)
    name: Mapped[Optional[str]] = mapped_column(Text)
    job_title: Mapped[Optional[str]] = mapped_column(Text)
    email: Mapped[Optional[str]] = mapped_column(Text)
    phone: Mapped[Optional[str]] = mapped_column(Text)
    linkedin_url: Mapped[Optional[str]] = mapped_column(Text)
    is_primary: Mapped[Optional[bool]] = mapped_column(Boolean, server_default=text('false'))
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))

    company: Mapped[Optional['Companies']] = relationship('Companies', back_populates='contacts')
    emails: Mapped[list['Emails']] = relationship('Emails', back_populates='contact')


class MarketOpportunities(Base):
    __tablename__ = 'market_opportunities'
    __table_args__ = (
        ForeignKeyConstraint(['product_id'], ['products.id'], name='market_opportunities_product_id_fkey'),
        PrimaryKeyConstraint('id', name='market_opportunities_pkey')
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    product_id: Mapped[Optional[int]] = mapped_column(BigInteger)
    country: Mapped[Optional[str]] = mapped_column(Text)
    opportunity_score: Mapped[Optional[int]] = mapped_column(Integer)
    market_size: Mapped[Optional[decimal.Decimal]] = mapped_column(Numeric)
    growth_rate: Mapped[Optional[decimal.Decimal]] = mapped_column(Numeric)
    competition_level: Mapped[Optional[str]] = mapped_column(Text)
    recommended_price_min: Mapped[Optional[decimal.Decimal]] = mapped_column(Numeric)
    recommended_price_max: Mapped[Optional[decimal.Decimal]] = mapped_column(Numeric)
    summary: Mapped[Optional[str]] = mapped_column(Text)
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))

    product: Mapped[Optional['Products']] = relationship('Products', back_populates='market_opportunities')


class MarketResearches(Base):
    __tablename__ = 'market_researches'
    __table_args__ = (
        ForeignKeyConstraint(['product_id'], ['products.id'], name='market_researches_product_id_fkey'),
        PrimaryKeyConstraint('id', name='market_researches_pkey')
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    product_id: Mapped[Optional[int]] = mapped_column(BigInteger)
    country: Mapped[Optional[str]] = mapped_column(Text)
    industry: Mapped[Optional[str]] = mapped_column(Text)
    report: Mapped[Optional[dict]] = mapped_column(JSONB)
    source_links: Mapped[Optional[dict]] = mapped_column(JSONB)
    confidence: Mapped[Optional[str]] = mapped_column(Text)
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))

    product: Mapped[Optional['Products']] = relationship('Products', back_populates='market_researches')


class MarketingContents(Base):
    __tablename__ = 'marketing_contents'
    __table_args__ = (
        ForeignKeyConstraint(['product_id'], ['products.id'], name='marketing_contents_product_id_fkey'),
        PrimaryKeyConstraint('id', name='marketing_contents_pkey')
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    product_id: Mapped[Optional[int]] = mapped_column(BigInteger)
    content_type: Mapped[Optional[str]] = mapped_column(Text)
    language: Mapped[Optional[str]] = mapped_column(Text)
    title: Mapped[Optional[str]] = mapped_column(Text)
    content: Mapped[Optional[str]] = mapped_column(Text)
    channel: Mapped[Optional[str]] = mapped_column(Text)
    status: Mapped[Optional[str]] = mapped_column(Text, server_default=text("'draft'::text"))
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))

    product: Mapped[Optional['Products']] = relationship('Products', back_populates='marketing_contents')


class Opportunities(Base):
    __tablename__ = 'opportunities'
    __table_args__ = (
        ForeignKeyConstraint(['company_id'], ['companies.id'], name='opportunities_company_id_fkey'),
        PrimaryKeyConstraint('id', name='opportunities_pkey')
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    company_id: Mapped[Optional[int]] = mapped_column(BigInteger)
    stage: Mapped[Optional[str]] = mapped_column(Text, server_default=text("'New Lead'::text"))
    estimated_value: Mapped[Optional[decimal.Decimal]] = mapped_column(Numeric)
    probability: Mapped[Optional[decimal.Decimal]] = mapped_column(Numeric)
    next_action: Mapped[Optional[str]] = mapped_column(Text)
    next_action_date: Mapped[Optional[datetime.date]] = mapped_column(Date)
    updated_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))

    company: Mapped[Optional['Companies']] = relationship('Companies', back_populates='opportunities')


class Quotations(Base):
    __tablename__ = 'quotations'
    __table_args__ = (
        ForeignKeyConstraint(['company_id'], ['companies.id'], name='quotations_company_id_fkey'),
        ForeignKeyConstraint(['product_id'], ['products.id'], name='quotations_product_id_fkey'),
        PrimaryKeyConstraint('id', name='quotations_pkey')
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    company_id: Mapped[Optional[int]] = mapped_column(BigInteger)
    product_id: Mapped[Optional[int]] = mapped_column(BigInteger)
    currency: Mapped[Optional[str]] = mapped_column(Text, server_default=text("'USD'::text"))
    unit_price: Mapped[Optional[decimal.Decimal]] = mapped_column(Numeric)
    quantity: Mapped[Optional[int]] = mapped_column(Integer)
    total_amount: Mapped[Optional[decimal.Decimal]] = mapped_column(Numeric)
    valid_until: Mapped[Optional[datetime.date]] = mapped_column(Date)
    status: Mapped[Optional[str]] = mapped_column(Text, server_default=text("'draft'::text"))
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))

    company: Mapped[Optional['Companies']] = relationship('Companies', back_populates='quotations')
    product: Mapped[Optional['Products']] = relationship('Products', back_populates='quotations')
    orders: Mapped[list['Orders']] = relationship('Orders', back_populates='quotation')


class Tasks(Base):
    __tablename__ = 'tasks'
    __table_args__ = (
        ForeignKeyConstraint(['agent_id'], ['agents.id'], name='tasks_agent_id_fkey'),
        PrimaryKeyConstraint('id', name='tasks_pkey')
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    task_type: Mapped[Optional[str]] = mapped_column(Text)
    natural_language: Mapped[Optional[str]] = mapped_column(Text)
    status: Mapped[Optional[str]] = mapped_column(Text, server_default=text("'pending'::text"))
    progress: Mapped[Optional[int]] = mapped_column(Integer, server_default=text('0'))
    current_step: Mapped[Optional[str]] = mapped_column(Text)
    result_summary: Mapped[Optional[str]] = mapped_column(Text)
    result_count: Mapped[Optional[int]] = mapped_column(Integer)
    error_message: Mapped[Optional[str]] = mapped_column(Text)
    agent_id: Mapped[Optional[int]] = mapped_column(BigInteger)
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))
    started_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True))
    finished_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True))

    agent: Mapped[Optional['Agents']] = relationship('Agents', back_populates='tasks')
    agent_runs: Mapped[list['AgentRuns']] = relationship('AgentRuns', back_populates='task')
    workflow_runs: Mapped[list['WorkflowRuns']] = relationship('WorkflowRuns', back_populates='task')


class AgentRuns(Base):
    __tablename__ = 'agent_runs'
    __table_args__ = (
        ForeignKeyConstraint(['agent_id'], ['agents.id'], name='agent_runs_agent_id_fkey'),
        ForeignKeyConstraint(['task_id'], ['tasks.id'], name='agent_runs_task_id_fkey'),
        PrimaryKeyConstraint('id', name='agent_runs_pkey')
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    task_id: Mapped[Optional[int]] = mapped_column(BigInteger)
    agent_id: Mapped[Optional[int]] = mapped_column(BigInteger)
    status: Mapped[Optional[str]] = mapped_column(Text, server_default=text("'running'::text"))
    input: Mapped[Optional[dict]] = mapped_column(JSONB)
    output: Mapped[Optional[dict]] = mapped_column(JSONB)
    started_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))
    finished_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True))

    agent: Mapped[Optional['Agents']] = relationship('Agents', back_populates='agent_runs')
    task: Mapped[Optional['Tasks']] = relationship('Tasks', back_populates='agent_runs')


class Emails(Base):
    __tablename__ = 'emails'
    __table_args__ = (
        ForeignKeyConstraint(['company_id'], ['companies.id'], name='emails_company_id_fkey'),
        ForeignKeyConstraint(['contact_id'], ['contacts.id'], name='emails_contact_id_fkey'),
        PrimaryKeyConstraint('id', name='emails_pkey')
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    company_id: Mapped[Optional[int]] = mapped_column(BigInteger)
    contact_id: Mapped[Optional[int]] = mapped_column(BigInteger)
    direction: Mapped[Optional[str]] = mapped_column(Text)
    subject: Mapped[Optional[str]] = mapped_column(Text)
    body: Mapped[Optional[str]] = mapped_column(Text)
    status: Mapped[Optional[str]] = mapped_column(Text, server_default=text("'draft'::text"))
    reply_classification: Mapped[Optional[str]] = mapped_column(Text)
    ai_analysis: Mapped[Optional[dict]] = mapped_column(JSONB)
    sent_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True))
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))

    company: Mapped[Optional['Companies']] = relationship('Companies', back_populates='emails')
    contact: Mapped[Optional['Contacts']] = relationship('Contacts', back_populates='emails')


class Orders(Base):
    __tablename__ = 'orders'
    __table_args__ = (
        ForeignKeyConstraint(['company_id'], ['companies.id'], name='orders_company_id_fkey'),
        ForeignKeyConstraint(['quotation_id'], ['quotations.id'], name='orders_quotation_id_fkey'),
        PrimaryKeyConstraint('id', name='orders_pkey')
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    company_id: Mapped[Optional[int]] = mapped_column(BigInteger)
    quotation_id: Mapped[Optional[int]] = mapped_column(BigInteger)
    order_number: Mapped[Optional[str]] = mapped_column(Text)
    status: Mapped[Optional[str]] = mapped_column(Text, server_default=text("'pending'::text"))
    total_amount: Mapped[Optional[decimal.Decimal]] = mapped_column(Numeric)
    currency: Mapped[Optional[str]] = mapped_column(Text, server_default=text("'USD'::text"))
    order_date: Mapped[Optional[datetime.date]] = mapped_column(Date)
    expected_delivery: Mapped[Optional[datetime.date]] = mapped_column(Date)
    created_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))

    company: Mapped[Optional['Companies']] = relationship('Companies', back_populates='orders')
    quotation: Mapped[Optional['Quotations']] = relationship('Quotations', back_populates='orders')


class WorkflowRuns(Base):
    __tablename__ = 'workflow_runs'
    __table_args__ = (
        ForeignKeyConstraint(['task_id'], ['tasks.id'], name='workflow_runs_task_id_fkey'),
        ForeignKeyConstraint(['workflow_id'], ['workflows.id'], name='workflow_runs_workflow_id_fkey'),
        PrimaryKeyConstraint('id', name='workflow_runs_pkey')
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    task_id: Mapped[Optional[int]] = mapped_column(BigInteger)
    workflow_id: Mapped[Optional[int]] = mapped_column(BigInteger)
    status: Mapped[Optional[str]] = mapped_column(Text, server_default=text("'running'::text"))
    current_step: Mapped[Optional[str]] = mapped_column(Text)
    steps: Mapped[Optional[dict]] = mapped_column(JSONB)
    result: Mapped[Optional[dict]] = mapped_column(JSONB)
    started_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True), server_default=text('now()'))
    finished_at: Mapped[Optional[datetime.datetime]] = mapped_column(DateTime(True))

    task: Mapped[Optional['Tasks']] = relationship('Tasks', back_populates='workflow_runs')
    workflow: Mapped[Optional['Workflows']] = relationship('Workflows', back_populates='workflow_runs')
