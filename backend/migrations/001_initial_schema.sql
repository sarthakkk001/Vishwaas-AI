-- Vishwaas AI Initial PostgreSQL Schema (15 normalized domain tables)

CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(20),
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'senior',
    age_group VARCHAR(30) DEFAULT '60+',
    city VARCHAR(100),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ix_users_email ON users (email);
CREATE INDEX IF NOT EXISTS ix_users_role ON users (role);

CREATE TABLE IF NOT EXISTS user_preferences (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    language VARCHAR(10) NOT NULL DEFAULT 'en',
    font_scale VARCHAR(20) NOT NULL DEFAULT 'normal',
    high_contrast BOOLEAN NOT NULL DEFAULT FALSE,
    reduced_motion BOOLEAN NOT NULL DEFAULT FALSE,
    voice_speed VARCHAR(20) NOT NULL DEFAULT 'normal',
    auto_read_results BOOLEAN NOT NULL DEFAULT FALSE,
    family_share_consent BOOLEAN NOT NULL DEFAULT TRUE,
    available_for_verification BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ix_user_preferences_user_id ON user_preferences (user_id);

CREATE TABLE IF NOT EXISTS admin_accounts (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    admin_level VARCHAR(40) NOT NULL DEFAULT 'moderator',
    department VARCHAR(80) NOT NULL DEFAULT 'Trust & Safety',
    can_manage_users BOOLEAN NOT NULL DEFAULT TRUE,
    can_manage_lessons BOOLEAN NOT NULL DEFAULT TRUE,
    can_review_reports BOOLEAN NOT NULL DEFAULT TRUE,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ix_admin_accounts_user_id ON admin_accounts (user_id);

CREATE TABLE IF NOT EXISTS family_invitations (
    id VARCHAR(36) PRIMARY KEY,
    senior_user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    invitee_name VARCHAR(120) NOT NULL,
    invitee_email VARCHAR(255) NOT NULL,
    relationship_label VARCHAR(60) NOT NULL,
    invitation_code VARCHAR(32) NOT NULL UNIQUE,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    responded_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS ix_family_invitations_senior_user_id ON family_invitations (senior_user_id);
CREATE INDEX IF NOT EXISTS ix_family_invitations_invitee_email ON family_invitations (invitee_email);
CREATE INDEX IF NOT EXISTS ix_family_invitations_status ON family_invitations (status);

CREATE TABLE IF NOT EXISTS trusted_contacts (
    id VARCHAR(36) PRIMARY KEY,
    senior_user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    family_user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    contact_name VARCHAR(120) NOT NULL,
    relationship_label VARCHAR(60) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    consent_share_summary BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ix_trusted_contacts_senior_user_id ON trusted_contacts (senior_user_id);
CREATE INDEX IF NOT EXISTS ix_trusted_contacts_family_user_id ON trusted_contacts (family_user_id);
CREATE INDEX IF NOT EXISTS ix_trusted_contacts_status ON trusted_contacts (status);

CREATE TABLE IF NOT EXISTS trustcheck_analyses (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    analysis_type VARCHAR(30) NOT NULL,
    language VARCHAR(10) NOT NULL DEFAULT 'en',
    input_preview VARCHAR(500) NOT NULL,
    risk_level VARCHAR(30) NOT NULL,
    risk_category VARCHAR(80) NOT NULL,
    risk_score INTEGER NOT NULL DEFAULT 0,
    headline VARCHAR(200) NOT NULL,
    simple_explanation TEXT NOT NULL,
    recommended_actions_json TEXT NOT NULL,
    extracted_data_json TEXT,
    ai_provider VARCHAR(50) NOT NULL DEFAULT 'vishwaas-rule-nlp',
    ai_limitation_note TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ix_trustcheck_analyses_user_id ON trustcheck_analyses (user_id);
CREATE INDEX IF NOT EXISTS ix_trustcheck_analyses_analysis_type ON trustcheck_analyses (analysis_type);
CREATE INDEX IF NOT EXISTS ix_trustcheck_analyses_risk_level ON trustcheck_analyses (risk_level);
CREATE INDEX IF NOT EXISTS ix_trustcheck_analyses_created_at ON trustcheck_analyses (created_at);

CREATE TABLE IF NOT EXISTS analysis_indicators (
    id VARCHAR(36) PRIMARY KEY,
    analysis_id VARCHAR(36) NOT NULL REFERENCES trustcheck_analyses(id) ON DELETE CASCADE,
    code VARCHAR(60) NOT NULL,
    title VARCHAR(150) NOT NULL,
    severity VARCHAR(20) NOT NULL,
    explanation TEXT NOT NULL,
    evidence_excerpt VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ix_analysis_indicators_analysis_id ON analysis_indicators (analysis_id);

CREATE TABLE IF NOT EXISTS uploaded_files_metadata (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    analysis_id VARCHAR(36) REFERENCES trustcheck_analyses(id) ON DELETE SET NULL,
    file_kind VARCHAR(30) NOT NULL,
    sanitized_filename VARCHAR(160) NOT NULL,
    mime_type VARCHAR(80) NOT NULL,
    size_bytes INTEGER NOT NULL,
    sha256_hash VARCHAR(64) NOT NULL,
    retained_on_disk BOOLEAN NOT NULL DEFAULT FALSE,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ix_uploaded_files_metadata_user_id ON uploaded_files_metadata (user_id);
CREATE INDEX IF NOT EXISTS ix_uploaded_files_metadata_analysis_id ON uploaded_files_metadata (analysis_id);

CREATE TABLE IF NOT EXISTS verification_requests (
    id VARCHAR(36) PRIMARY KEY,
    senior_user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    trusted_contact_id VARCHAR(36) NOT NULL REFERENCES trusted_contacts(id) ON DELETE CASCADE,
    family_user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    analysis_id VARCHAR(36) REFERENCES trustcheck_analyses(id) ON DELETE SET NULL,
    request_title VARCHAR(200) NOT NULL,
    shared_summary TEXT NOT NULL,
    consent_confirmed BOOLEAN NOT NULL DEFAULT TRUE,
    status VARCHAR(30) NOT NULL DEFAULT 'pending',
    family_response_type VARCHAR(40),
    family_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    responded_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS ix_verification_requests_senior_user_id ON verification_requests (senior_user_id);
CREATE INDEX IF NOT EXISTS ix_verification_requests_trusted_contact_id ON verification_requests (trusted_contact_id);
CREATE INDEX IF NOT EXISTS ix_verification_requests_family_user_id ON verification_requests (family_user_id);
CREATE INDEX IF NOT EXISTS ix_verification_requests_status ON verification_requests (status);

CREATE TABLE IF NOT EXISTS safety_lessons (
    id VARCHAR(36) PRIMARY KEY,
    slug VARCHAR(100) NOT NULL UNIQUE,
    category VARCHAR(60) NOT NULL,
    title_en VARCHAR(200) NOT NULL,
    title_hi VARCHAR(200) NOT NULL,
    title_mr VARCHAR(200) NOT NULL,
    summary_en TEXT NOT NULL,
    summary_hi TEXT NOT NULL,
    summary_mr TEXT NOT NULL,
    content_en TEXT NOT NULL,
    content_hi TEXT NOT NULL,
    content_mr TEXT NOT NULL,
    example_en TEXT NOT NULL,
    example_hi TEXT NOT NULL,
    example_mr TEXT NOT NULL,
    takeaway_en VARCHAR(300) NOT NULL,
    takeaway_hi VARCHAR(300) NOT NULL,
    takeaway_mr VARCHAR(300) NOT NULL,
    illustration_key VARCHAR(60) NOT NULL DEFAULT 'shield-check',
    estimated_minutes INTEGER NOT NULL DEFAULT 3,
    sort_order INTEGER NOT NULL DEFAULT 1,
    is_published BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ix_safety_lessons_slug ON safety_lessons (slug);
CREATE INDEX IF NOT EXISTS ix_safety_lessons_category ON safety_lessons (category);

CREATE TABLE IF NOT EXISTS quiz_questions (
    id VARCHAR(36) PRIMARY KEY,
    lesson_id VARCHAR(36) NOT NULL REFERENCES safety_lessons(id) ON DELETE CASCADE,
    question_en TEXT NOT NULL,
    question_hi TEXT NOT NULL,
    question_mr TEXT NOT NULL,
    options_json TEXT NOT NULL,
    correct_index INTEGER NOT NULL,
    explanation_en TEXT NOT NULL,
    explanation_hi TEXT NOT NULL,
    explanation_mr TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS ix_quiz_questions_lesson_id ON quiz_questions (lesson_id);

CREATE TABLE IF NOT EXISTS quiz_attempts (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    lesson_id VARCHAR(36) NOT NULL REFERENCES safety_lessons(id) ON DELETE CASCADE,
    score INTEGER NOT NULL,
    total_questions INTEGER NOT NULL,
    passed BOOLEAN NOT NULL DEFAULT FALSE,
    answers_json TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ix_quiz_attempts_user_id ON quiz_attempts (user_id);
CREATE INDEX IF NOT EXISTS ix_quiz_attempts_lesson_id ON quiz_attempts (lesson_id);

CREATE TABLE IF NOT EXISTS community_reports (
    id VARCHAR(36) PRIMARY KEY,
    reporter_user_id VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL,
    category VARCHAR(60) NOT NULL,
    channel VARCHAR(40) NOT NULL DEFAULT 'WhatsApp',
    region VARCHAR(80) NOT NULL DEFAULT 'India',
    masked_pattern TEXT NOT NULL,
    warning_summary TEXT NOT NULL,
    verification_status VARCHAR(30) NOT NULL DEFAULT 'unverified',
    source_label VARCHAR(80) NOT NULL DEFAULT 'Community Submission',
    moderator_notes TEXT,
    reviewed_by VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reviewed_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS ix_community_reports_category ON community_reports (category);
CREATE INDEX IF NOT EXISTS ix_community_reports_status ON community_reports (verification_status);
CREATE INDEX IF NOT EXISTS ix_community_reports_created_at ON community_reports (created_at);

CREATE TABLE IF NOT EXISTS notifications (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category VARCHAR(40) NOT NULL DEFAULT 'info',
    title VARCHAR(160) NOT NULL,
    message TEXT NOT NULL,
    action_url VARCHAR(200),
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ix_notifications_user_id ON notifications (user_id);
CREATE INDEX IF NOT EXISTS ix_notifications_is_read ON notifications (is_read);

CREATE TABLE IF NOT EXISTS user_activity (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    activity_type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    details TEXT,
    reference_id VARCHAR(36),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ix_user_activity_user_id ON user_activity (user_id);
CREATE INDEX IF NOT EXISTS ix_user_activity_activity_type ON user_activity (activity_type);
CREATE INDEX IF NOT EXISTS ix_user_activity_created_at ON user_activity (created_at);
