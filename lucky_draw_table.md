-- Table: public.mr_users

-- DROP TABLE IF EXISTS public.mr_users;

CREATE TABLE IF NOT EXISTS public.mr_users
(
    us_code bigint NOT NULL DEFAULT nextval('mr_users_us_code_seq'::regclass),
    usid bigint NOT NULL,
    us_name text COLLATE pg_catalog."default" NOT NULL,
    us_pwd text COLLATE pg_catalog."default" NOT NULL,
    CONSTRAINT mr_users_pkey PRIMARY KEY (usid)
)

TABLESPACE pg_default;

ALTER TABLE IF EXISTS public.mr_users
    OWNER to postgres;



-- Table: public.trn_registration

-- DROP TABLE IF EXISTS public.trn_registration;

CREATE TABLE IF NOT EXISTS public.trn_registration
(
    reg_code bigint NOT NULL DEFAULT nextval('trn_registration_reg_code_seq'::regclass),
    reg_id bigint NOT NULL,
    reg_user_name text COLLATE pg_catalog."default" NOT NULL,
    reg_mobile_no text COLLATE pg_catalog."default" NOT NULL,
    status_code integer NOT NULL DEFAULT 1,
    created_at timestamp with time zone NOT NULL,
    lucky_draw_date timestamp with time zone,
    CONSTRAINT trn_registration_pkey PRIMARY KEY (reg_id)
)

TABLESPACE pg_default;

ALTER TABLE IF EXISTS public.trn_registration
    OWNER to postgres;

-- Table: public.trn_otp

-- DROP TABLE IF EXISTS public.trn_otp;

CREATE TABLE IF NOT EXISTS public.trn_otp
(
    otp_code bigint NOT NULL DEFAULT nextval('trn_otp_otp_code_seq'::regclass),
    op_usid bigint NOT NULL,
    op_otp_code integer NOT NULL,
    op_status_code integer NOT NULL,
    op_created_at timestamp with time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT trn_otp_pkey PRIMARY KEY (otp_code)
)

TABLESPACE pg_default;

ALTER TABLE IF EXISTS public.trn_otp
    OWNER to postgres;