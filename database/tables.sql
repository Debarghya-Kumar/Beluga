BEGIN;

DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN (
        SELECT tablename
        FROM pg_tables
        WHERE schemaname = 'public'
          AND tablename <> 'flyway_schema_history'
    ) LOOP
        EXECUTE 'DROP TABLE IF EXISTS public.' || quote_ident(r.tablename) || ' CASCADE';
    END LOOP;
END $$;

DROP FUNCTION IF EXISTS set_updated_at() CASCADE;

CREATE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TABLE users (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email VARCHAR(255) NOT NULL CHECK (length(trim(email)) > 0),
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('STUDENT', 'COURSE_PROVIDER', 'ADMIN')),
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'
        CHECK (status IN ('PENDING_REVIEW', 'ACTIVE', 'REJECTED', 'RESTRICTED', 'KICKED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_users_role_status_initial CHECK (
        role = 'COURSE_PROVIDER' OR status NOT IN ('PENDING_REVIEW', 'REJECTED')
    )
);

CREATE TABLE students (
    user_id BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE RESTRICT,
    full_name VARCHAR(150) NOT NULL,
    date_of_birth DATE NOT NULL CHECK (date_of_birth <= CURRENT_DATE),
    last_qualification VARCHAR(20) NOT NULL CHECK (last_qualification IN ('10TH', '12TH', 'UNDERGRAD', 'POST_GRAD', 'PHD')),
    primary_phone VARCHAR(20) NOT NULL,
    secondary_phone VARCHAR(20),
    employment_status VARCHAR(50) NOT NULL CHECK (employment_status IN ('EMPLOYED', 'STUDENT')),
    employer VARCHAR(150),
    current_job_role VARCHAR(100),
    address_line VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    district VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    pincode VARCHAR(15) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_student_employment_fields CHECK (
        employment_status = 'EMPLOYED'
        OR (employer IS NULL AND current_job_role IS NULL)
    )
);

CREATE TABLE course_providers (
    user_id BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE RESTRICT,
    name VARCHAR(150) NOT NULL,
    owner_name VARCHAR(150) NOT NULL,
    provider_type VARCHAR(15) NOT NULL CHECK (provider_type IN ('PRIVATE', 'GOVERNMENT')),
    primary_phone VARCHAR(20) NOT NULL,
    secondary_phone VARCHAR(20),
    website_url VARCHAR(255) CHECK (website_url IS NULL OR website_url ~* '^https?://'),
    address_line VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    district VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    pincode VARCHAR(15) NOT NULL,
    approval_status VARCHAR(20) NOT NULL DEFAULT 'PENDING_REVIEW'
        CHECK (approval_status IN ('PENDING_REVIEW', 'APPROVED', 'REJECTED')),
    approved_by BIGINT REFERENCES users(id) ON DELETE RESTRICT,
    approved_at TIMESTAMPTZ,
    rejected_by BIGINT REFERENCES users(id) ON DELETE RESTRICT,
    rejected_at TIMESTAMPTZ,
    rejection_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_provider_approval_state CHECK (
        (
            approval_status = 'PENDING_REVIEW'
            AND approved_by IS NULL AND approved_at IS NULL
            AND rejected_by IS NULL AND rejected_at IS NULL AND rejection_reason IS NULL
        )
        OR (
            approval_status = 'APPROVED'
            AND approved_by IS NOT NULL AND approved_at IS NOT NULL
            AND rejected_by IS NULL AND rejected_at IS NULL AND rejection_reason IS NULL
        )
        OR (
            approval_status = 'REJECTED'
            AND approved_by IS NULL AND approved_at IS NULL
            AND rejected_by IS NOT NULL AND rejected_at IS NOT NULL
            AND rejection_reason IS NOT NULL AND length(trim(rejection_reason)) > 0
        )
    )
);

CREATE TABLE trainers (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    provider_id BIGINT NOT NULL REFERENCES course_providers(user_id) ON DELETE RESTRICT,
    full_name VARCHAR(150) NOT NULL,
    qualifications TEXT NOT NULL,
    primary_phone VARCHAR(20) NOT NULL,
    secondary_phone VARCHAR(20),
    address_line VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    district VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    pincode VARCHAR(15) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_trainers_id_provider UNIQUE (id, provider_id)
);

CREATE TABLE skills (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) NOT NULL CHECK (length(trim(name)) > 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE career_roles (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title VARCHAR(150) NOT NULL CHECK (length(trim(title)) > 0),
    description TEXT,
    min_pay_lpa NUMERIC(6, 2) NOT NULL CHECK (min_pay_lpa >= 0),
    max_pay_lpa NUMERIC(6, 2) NOT NULL CHECK (max_pay_lpa >= min_pay_lpa),
    experience_years_required NUMERIC(4, 1) NOT NULL CHECK (experience_years_required >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE role_skills (
    role_id BIGINT NOT NULL REFERENCES career_roles(id) ON DELETE CASCADE,
    skill_id BIGINT NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, skill_id)
);

CREATE TABLE student_target_roles (
    student_id BIGINT NOT NULL REFERENCES students(user_id) ON DELETE CASCADE,
    role_id BIGINT NOT NULL REFERENCES career_roles(id) ON DELETE CASCADE,
    added_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (student_id, role_id)
);

CREATE TABLE student_skills (
    student_id BIGINT NOT NULL REFERENCES students(user_id) ON DELETE CASCADE,
    skill_id BIGINT NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    acquired_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (student_id, skill_id)
);

CREATE TABLE student_resumes (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(user_id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    file_key VARCHAR(500) NOT NULL,
    uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE student_projects (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(user_id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    project_url VARCHAR(500) CHECK (project_url IS NULL OR project_url ~* '^https?://'),
    repo_url VARCHAR(500) CHECK (repo_url IS NULL OR repo_url ~* '^https?://'),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE courses (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    provider_id BIGINT NOT NULL REFERENCES course_providers(user_id) ON DELETE RESTRICT,
    name VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    level VARCHAR(20) NOT NULL CHECK (level IN ('BEGINNER', 'INTERMEDIATE', 'ADVANCED')),
    duration_days INT NOT NULL CHECK (duration_days > 0),
    certificate_template_key VARCHAR(500) CHECK (certificate_template_key IS NULL OR length(trim(certificate_template_key)) > 0),
    status VARCHAR(35) NOT NULL DEFAULT 'AVAILABLE'
        CHECK (status IN ('AVAILABLE', 'DISCONTINUED', 'SUSPENDED_UNTRUSTED_PROVIDER')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_courses_id_provider UNIQUE (id, provider_id)
);

CREATE TABLE student_certificates (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(user_id) ON DELETE RESTRICT,
    course_id BIGINT REFERENCES courses(id) ON DELETE RESTRICT,
    title VARCHAR(200) NOT NULL,
    issuer_name VARCHAR(150),
    certificate_key VARCHAR(500) NOT NULL,
    is_external BOOLEAN NOT NULL DEFAULT FALSE,
    issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_certificate_origin CHECK (
        (is_external = TRUE AND course_id IS NULL AND issuer_name IS NOT NULL AND length(trim(issuer_name)) > 0)
        OR
        (is_external = FALSE AND course_id IS NOT NULL)
    )
);

CREATE TABLE course_skills (
    course_id BIGINT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    skill_id BIGINT NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    PRIMARY KEY (course_id, skill_id)
);

CREATE TABLE course_trainers (
    course_id BIGINT NOT NULL,
    trainer_id BIGINT NOT NULL,
    provider_id BIGINT NOT NULL,
    PRIMARY KEY (course_id, trainer_id),
    CONSTRAINT fk_course_trainers_course_provider
        FOREIGN KEY (course_id, provider_id) REFERENCES courses(id, provider_id) ON DELETE CASCADE,
    CONSTRAINT fk_course_trainers_trainer_provider
        FOREIGN KEY (trainer_id, provider_id) REFERENCES trainers(id, provider_id) ON DELETE CASCADE
);

CREATE TABLE course_materials (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    course_id BIGINT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    file_key VARCHAR(500) NOT NULL,
    uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE course_videos (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    course_id BIGINT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    file_key VARCHAR(500) NOT NULL,
    sequence_order INT NOT NULL CHECK (sequence_order > 0),
    file_size_bytes BIGINT NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes < 209715200),
    uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_course_videos_id_course UNIQUE (id, course_id),
    CONSTRAINT uq_course_videos_sequence UNIQUE (course_id, sequence_order) DEFERRABLE INITIALLY DEFERRED
);

CREATE TABLE enrollments (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(user_id) ON DELETE RESTRICT,
    course_id BIGINT NOT NULL REFERENCES courses(id) ON DELETE RESTRICT,
    status VARCHAR(20) NOT NULL DEFAULT 'IN_PROGRESS' CHECK (status IN ('IN_PROGRESS', 'COMPLETED', 'KICKED')),
    is_revising BOOLEAN NOT NULL DEFAULT FALSE,
    last_watched_video_id BIGINT,
    enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (student_id, course_id),
    CONSTRAINT uq_enrollments_id_course UNIQUE (id, course_id),
    CONSTRAINT fk_enrollments_last_watched_video
        FOREIGN KEY (last_watched_video_id, course_id)
        REFERENCES course_videos(id, course_id)
        ON DELETE SET NULL (last_watched_video_id),
    CONSTRAINT chk_enrollment_state CHECK (
        (status = 'COMPLETED' AND completed_at IS NOT NULL AND completed_at >= enrolled_at)
        OR
        (status IN ('IN_PROGRESS', 'KICKED') AND completed_at IS NULL AND is_revising = FALSE)
    )
);

CREATE TABLE course_kicks (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    enrollment_id BIGINT NOT NULL,
    course_id BIGINT NOT NULL,
    kicked_by_provider_id BIGINT NOT NULL,
    reason TEXT NOT NULL CHECK (length(trim(reason)) > 0),
    kicked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_course_kicks_id_enrollment UNIQUE (id, enrollment_id),
    CONSTRAINT fk_course_kicks_enrollment_course
        FOREIGN KEY (enrollment_id, course_id) REFERENCES enrollments(id, course_id) ON DELETE RESTRICT,
    CONSTRAINT fk_course_kicks_course_provider
        FOREIGN KEY (course_id, kicked_by_provider_id) REFERENCES courses(id, provider_id) ON DELETE RESTRICT
);

CREATE TABLE course_rejoin_requests (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    enrollment_id BIGINT NOT NULL REFERENCES enrollments(id) ON DELETE RESTRICT,
    course_kick_id BIGINT NOT NULL,
    student_message TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
    requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reviewed_at TIMESTAMPTZ,
    CONSTRAINT fk_rejoin_kick_enrollment
        FOREIGN KEY (course_kick_id, enrollment_id) REFERENCES course_kicks(id, enrollment_id) ON DELETE RESTRICT,
    CONSTRAINT chk_rejoin_review_state CHECK (
        (status = 'PENDING' AND reviewed_at IS NULL)
        OR
        (status IN ('APPROVED', 'REJECTED') AND reviewed_at IS NOT NULL AND reviewed_at >= requested_at)
    )
);

CREATE TABLE course_reviews (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    student_id BIGINT NOT NULL,
    course_id BIGINT NOT NULL,
    rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (student_id, course_id),
    CONSTRAINT fk_course_reviews_enrollment
        FOREIGN KEY (student_id, course_id) REFERENCES enrollments(student_id, course_id) ON DELETE RESTRICT
);

CREATE TABLE certification_coupons (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(user_id) ON DELETE RESTRICT,
    source_enrollment_id BIGINT NOT NULL UNIQUE REFERENCES enrollments(id) ON DELETE RESTRICT,
    replacement_enrollment_id BIGINT UNIQUE REFERENCES enrollments(id) ON DELETE RESTRICT,
    code VARCHAR(64) NOT NULL UNIQUE CHECK (length(trim(code)) > 0),
    discount_percent SMALLINT NOT NULL DEFAULT 95 CHECK (discount_percent = 95),
    redeemed_course_id BIGINT REFERENCES courses(id) ON DELETE RESTRICT,
    issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    used_at TIMESTAMPTZ,
    CONSTRAINT chk_coupon_different_enrollments CHECK (
        replacement_enrollment_id IS NULL OR replacement_enrollment_id <> source_enrollment_id
    ),
    CONSTRAINT chk_coupon_redemption_state CHECK (
        (used_at IS NULL AND redeemed_course_id IS NULL)
        OR
        (used_at IS NOT NULL AND used_at >= issued_at)
    )
);

CREATE TABLE platform_feedback (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    feedback_type VARCHAR(20) NOT NULL CHECK (feedback_type IN ('SITE_SUGGESTION', 'REPORT')),
    target_type VARCHAR(30) NOT NULL DEFAULT 'GENERAL'
        CHECK (target_type IN ('COURSE', 'COURSE_PROVIDER', 'STUDENT', 'REVIEW', 'GENERAL')),
    target_id BIGINT,
    content TEXT NOT NULL CHECK (length(trim(content)) > 0),
    status VARCHAR(20) NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'REVIEWED', 'RESOLVED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_platform_feedback_target CHECK (
        (target_type = 'GENERAL' AND target_id IS NULL)
        OR
        (target_type IN ('COURSE', 'COURSE_PROVIDER', 'STUDENT', 'REVIEW') AND target_id IS NOT NULL)
    ),
    CONSTRAINT chk_platform_feedback_type_target CHECK (
        feedback_type = 'SITE_SUGGESTION' OR target_type <> 'GENERAL'
    )
);

CREATE TABLE platform_kicks (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    target_user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    kicked_by_admin_id BIGINT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    reason TEXT NOT NULL CHECK (length(trim(reason)) > 0),
    kicked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    restored_by_admin_id BIGINT REFERENCES users(id) ON DELETE RESTRICT,
    restored_at TIMESTAMPTZ,
    CONSTRAINT chk_platform_kick_not_self CHECK (target_user_id <> kicked_by_admin_id),
    CONSTRAINT chk_platform_restore_consistency CHECK (
        (restored_at IS NULL AND restored_by_admin_id IS NULL)
        OR
        (restored_at IS NOT NULL AND restored_by_admin_id IS NOT NULL AND restored_at >= kicked_at)
    )
);

CREATE TABLE refresh_tokens (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ,
    replaced_by_token_id BIGINT REFERENCES refresh_tokens(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_refresh_token_expiry CHECK (expires_at > created_at),
    CONSTRAINT chk_refresh_token_revoked CHECK (revoked_at IS NULL OR revoked_at >= created_at)
);

CREATE UNIQUE INDEX uq_users_email_lower ON users (LOWER(TRIM(email)));
CREATE UNIQUE INDEX uq_skills_name_lower ON skills (LOWER(TRIM(name)));
CREATE UNIQUE INDEX uq_career_roles_title_lower ON career_roles (LOWER(TRIM(title)));

CREATE INDEX idx_users_role_status ON users (role, status);
CREATE INDEX idx_course_providers_approval_status ON course_providers (approval_status);
CREATE INDEX idx_trainers_provider_id ON trainers (provider_id);
CREATE INDEX idx_career_roles_filters ON career_roles (min_pay_lpa, max_pay_lpa, experience_years_required);
CREATE INDEX idx_role_skills_skill_id ON role_skills (skill_id);
CREATE INDEX idx_student_target_roles_role_id ON student_target_roles (role_id);
CREATE INDEX idx_student_skills_skill_id ON student_skills (skill_id);
CREATE INDEX idx_courses_provider_status ON courses (provider_id, status);
CREATE INDEX idx_course_skills_skill_id ON course_skills (skill_id);
CREATE INDEX idx_course_trainers_trainer_id ON course_trainers (trainer_id);
CREATE INDEX idx_course_materials_course_id ON course_materials (course_id);
CREATE INDEX idx_student_resumes_student_id ON student_resumes (student_id);
CREATE INDEX idx_student_projects_student_id ON student_projects (student_id);
CREATE INDEX idx_student_certificates_student_id ON student_certificates (student_id);
CREATE INDEX idx_enrollments_course_status ON enrollments (course_id, status);
CREATE INDEX idx_course_kicks_enrollment_id ON course_kicks (enrollment_id);
CREATE INDEX idx_course_rejoin_requests_enrollment_id ON course_rejoin_requests (enrollment_id);
CREATE INDEX idx_course_rejoin_requests_kick_id ON course_rejoin_requests (course_kick_id);
CREATE INDEX idx_course_reviews_course_id ON course_reviews (course_id);
CREATE INDEX idx_certification_coupons_student_used ON certification_coupons (student_id, used_at);
CREATE INDEX idx_platform_feedback_type_status ON platform_feedback (feedback_type, status);
CREATE INDEX idx_platform_kicks_target_user ON platform_kicks (target_user_id);
CREATE INDEX idx_refresh_tokens_active_user ON refresh_tokens (user_id) WHERE revoked_at IS NULL;
CREATE INDEX idx_refresh_tokens_expires_at ON refresh_tokens (expires_at);

CREATE UNIQUE INDEX uq_student_internal_course_cert
    ON student_certificates (student_id, course_id)
    WHERE course_id IS NOT NULL;

CREATE UNIQUE INDEX uq_pending_rejoin_per_enrollment
    ON course_rejoin_requests (enrollment_id)
    WHERE status = 'PENDING';

CREATE UNIQUE INDEX uq_active_platform_kick
    ON platform_kicks (target_user_id)
    WHERE restored_at IS NULL;

CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_students_updated_at BEFORE UPDATE ON students FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_course_providers_updated_at BEFORE UPDATE ON course_providers FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_trainers_updated_at BEFORE UPDATE ON trainers FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_career_roles_updated_at BEFORE UPDATE ON career_roles FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_student_projects_updated_at BEFORE UPDATE ON student_projects FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_courses_updated_at BEFORE UPDATE ON courses FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_enrollments_updated_at BEFORE UPDATE ON enrollments FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_course_reviews_updated_at BEFORE UPDATE ON course_reviews FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_platform_feedback_updated_at BEFORE UPDATE ON platform_feedback FOR EACH ROW EXECUTE FUNCTION set_updated_at();

COMMIT;
