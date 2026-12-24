CREATE TYPE "public"."estate_status" AS ENUM('selling', 'sold_out');--> statement-breakpoint
CREATE TYPE "public"."inspection_status" AS ENUM('new', 'confirmed', 'done', 'cancelled');--> statement-breakpoint
CREATE TABLE "booking_attempts" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"ip_hash" varchar(64) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "estates" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" varchar(80) NOT NULL,
	"name" varchar(120) NOT NULL,
	"location" varchar(160),
	"min_sqm" integer,
	"max_sqm" integer,
	"status" "estate_status" NOT NULL,
	"price_from_ngn" bigint,
	"image" varchar(255),
	"image_alt" varchar(255),
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "estates_slug_unique" UNIQUE("slug"),
	CONSTRAINT "sqm_range" CHECK ("estates"."min_sqm" IS NULL OR "estates"."max_sqm" IS NULL OR "estates"."min_sqm" <= "estates"."max_sqm"),
	CONSTRAINT "price_positive" CHECK ("estates"."price_from_ngn" IS NULL OR "estates"."price_from_ngn" > 0)
);
--> statement-breakpoint
CREATE TABLE "inspection_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"full_name" varchar(100) NOT NULL,
	"phone_e164" varchar(16) NOT NULL,
	"estate_id" integer,
	"preferred_date" date NOT NULL,
	"status" "inspection_status" DEFAULT 'new' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"notified_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "inspection_requests" ADD CONSTRAINT "inspection_requests_estate_id_estates_id_fk" FOREIGN KEY ("estate_id") REFERENCES "public"."estates"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ix_booking_attempts_ip_time" ON "booking_attempts" USING btree ("ip_hash","created_at");--> statement-breakpoint
CREATE INDEX "ix_inspection_requests_dedupe" ON "inspection_requests" USING btree ("phone_e164","preferred_date","estate_id","created_at");