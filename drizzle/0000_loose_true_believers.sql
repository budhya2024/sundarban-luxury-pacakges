CREATE TABLE "admin_password_resets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"admin_id" uuid NOT NULL,
	"token" varchar(255) NOT NULL,
	"type" varchar(50) DEFAULT 'reset_password' NOT NULL,
	"expires_at" timestamp NOT NULL,
	"used_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "admin_password_resets_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "admin_users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"username" varchar(100) NOT NULL,
	"email" varchar(255) NOT NULL,
	"password_hash" text NOT NULL,
	"name" varchar(100) DEFAULT 'Super Admin' NOT NULL,
	"role" varchar(50) DEFAULT 'super_admin' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "admin_users_username_unique" UNIQUE("username"),
	CONSTRAINT "admin_users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "blog_posts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" varchar(255) NOT NULL,
	"title" text NOT NULL,
	"excerpt" text,
	"content" text NOT NULL,
	"image" text,
	"category" varchar(100) NOT NULL,
	"date" varchar(50),
	"read_time" varchar(50),
	"author" varchar(100) DEFAULT 'Editorial Team',
	"author_image" text,
	"tags" jsonb DEFAULT '[]'::jsonb,
	"focus_keyword" text,
	"status" varchar(20) DEFAULT 'Published' NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"meta_title" text,
	"meta_description" text,
	"views" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "blog_posts_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "bookings" (
	"id" varchar(100) PRIMARY KEY NOT NULL,
	"booking_code" varchar(50) NOT NULL,
	"guest_name" varchar(255) NOT NULL,
	"email" varchar(255) NOT NULL,
	"phone" varchar(50) NOT NULL,
	"package_or_room" varchar(255) NOT NULL,
	"type" varchar(50) DEFAULT 'Tour Package' NOT NULL,
	"travel_date" varchar(50) NOT NULL,
	"guests_count" integer DEFAULT 1 NOT NULL,
	"total_amount" integer NOT NULL,
	"paid_amount" integer DEFAULT 0 NOT NULL,
	"payment_status" varchar(50) DEFAULT 'Unpaid' NOT NULL,
	"booking_status" varchar(50) DEFAULT 'Pending' NOT NULL,
	"special_requests" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "bookings_booking_code_unique" UNIQUE("booking_code")
);
--> statement-breakpoint
CREATE TABLE "contact_cards" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"icon_key" varchar(50) DEFAULT 'phone' NOT NULL,
	"title" varchar(100) NOT NULL,
	"subtitle" varchar(255),
	"details" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"action_type" varchar(50) DEFAULT 'none' NOT NULL,
	"action_value" text,
	"is_primary" boolean DEFAULT false NOT NULL,
	"status" varchar(20) DEFAULT 'Active' NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contact_general_info" (
	"id" varchar(50) PRIMARY KEY DEFAULT 'default' NOT NULL,
	"hero_title" text,
	"hero_subtitle" text,
	"helpdesk_phone" varchar(50),
	"whatsapp_number" varchar(50),
	"official_email" varchar(255),
	"support_email" varchar(255),
	"main_address" text,
	"working_hours" varchar(255),
	"google_map_embed_url" text,
	"emergency_hotline" varchar(50),
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contact_inquiries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(255) NOT NULL,
	"email" varchar(255) NOT NULL,
	"phone" varchar(50) NOT NULL,
	"subject" text,
	"message" text NOT NULL,
	"status" varchar(50) DEFAULT 'New' NOT NULL,
	"source" varchar(50) DEFAULT 'Contact Form' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "faqs" (
	"id" varchar(100) PRIMARY KEY NOT NULL,
	"question_number" varchar(50) NOT NULL,
	"question" text NOT NULL,
	"answer" text NOT NULL,
	"category" varchar(100) DEFAULT 'General',
	"order" integer DEFAULT 0 NOT NULL,
	"status" varchar(50) DEFAULT 'Active' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "gallery_items" (
	"id" varchar(100) PRIMARY KEY NOT NULL,
	"src" text NOT NULL,
	"alt" varchar(255) NOT NULL,
	"title" varchar(255) NOT NULL,
	"location" varchar(255) NOT NULL,
	"column" varchar(50) DEFAULT 'col1' NOT NULL,
	"category" varchar(100) DEFAULT 'Cruises',
	"order" integer DEFAULT 0 NOT NULL,
	"status" varchar(50) DEFAULT 'Active' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "global_alert_banner" (
	"id" varchar(50) PRIMARY KEY DEFAULT 'default' NOT NULL,
	"is_enabled" boolean DEFAULT true NOT NULL,
	"text" text NOT NULL,
	"badge" varchar(100) DEFAULT 'Urgent Update' NOT NULL,
	"type" varchar(50) DEFAULT 'alert-red' NOT NULL,
	"action_text" varchar(100),
	"action_url" varchar(255),
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "hotel_inquiries" (
	"id" varchar(100) PRIMARY KEY NOT NULL,
	"ref_id" varchar(50) NOT NULL,
	"guest_name" varchar(255) NOT NULL,
	"phone" varchar(50) NOT NULL,
	"email" varchar(255) NOT NULL,
	"package_name" varchar(255),
	"room_name" varchar(255) NOT NULL,
	"room_code" varchar(50),
	"check_in" varchar(50) NOT NULL,
	"check_out" varchar(50),
	"nights" integer DEFAULT 1 NOT NULL,
	"guests_count" varchar(100) NOT NULL,
	"rooms_count" integer DEFAULT 1 NOT NULL,
	"total_amount" integer NOT NULL,
	"paid_amount" integer DEFAULT 0 NOT NULL,
	"payment_status" varchar(50) DEFAULT 'Pending' NOT NULL,
	"status" varchar(50) DEFAULT 'Pending' NOT NULL,
	"date" varchar(50) NOT NULL,
	"special_requests" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "hotel_inquiries_ref_id_unique" UNIQUE("ref_id")
);
--> statement-breakpoint
CREATE TABLE "hotel_photos" (
	"id" varchar(100) PRIMARY KEY NOT NULL,
	"title" varchar(255) NOT NULL,
	"category" varchar(100) NOT NULL,
	"image_url" text NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "hotel_rooms" (
	"id" varchar(100) PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"code" varchar(50) NOT NULL,
	"price_per_night" integer NOT NULL,
	"capacity" varchar(100) NOT NULL,
	"bed_type" varchar(100) NOT NULL,
	"total_rooms" integer DEFAULT 10 NOT NULL,
	"available_rooms" integer DEFAULT 5 NOT NULL,
	"status" varchar(50) DEFAULT 'Available' NOT NULL,
	"image" text NOT NULL,
	"amenities" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "hotel_rooms_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "menu_items" (
	"id" varchar(100) PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"category" varchar(100) NOT NULL,
	"price_tag" varchar(100),
	"tag" varchar(100),
	"image" text NOT NULL,
	"description" text,
	"is_chef_special" boolean DEFAULT false NOT NULL,
	"status" varchar(50) DEFAULT 'Active' NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "page_contents" (
	"page_key" varchar(50) PRIMARY KEY NOT NULL,
	"page_name" varchar(100) NOT NULL,
	"page_route" varchar(100) NOT NULL,
	"hero_title" text NOT NULL,
	"hero_subtitle" text,
	"hero_badge" varchar(100),
	"hero_background_image" text,
	"meta_description" text,
	"sections" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"custom_data" jsonb DEFAULT '{}'::jsonb,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "testimonial_settings" (
	"id" varchar(50) PRIMARY KEY DEFAULT 'default' NOT NULL,
	"display_mode" varchar(50) DEFAULT 'google' NOT NULL,
	"google_place_id" varchar(255) DEFAULT 'ChIJ74-8t225-TkRk9b3Psm9Fz8',
	"google_place_url" text DEFAULT 'https://maps.app.goo.gl/49hCpzhsd1WremJW6?g_st=awb',
	"featurable_id" varchar(255),
	"google_api_key" varchar(255),
	"google_rating" real DEFAULT 4.9 NOT NULL,
	"google_reviews_count" integer DEFAULT 284 NOT NULL,
	"google_badge_text" varchar(255) DEFAULT 'Verified Google Business Rating',
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "testimonials" (
	"id" varchar(100) PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"role" varchar(255) DEFAULT 'Guest' NOT NULL,
	"avatar" text,
	"rating" integer DEFAULT 5 NOT NULL,
	"text" text NOT NULL,
	"tour_package" varchar(255),
	"date" varchar(100),
	"featured" boolean DEFAULT false NOT NULL,
	"status" varchar(50) DEFAULT 'Active' NOT NULL,
	"source" varchar(50) DEFAULT 'manual' NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tour_packages" (
	"id" varchar(100) PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"slug" varchar(255) NOT NULL,
	"subtitle" text,
	"duration" varchar(100) NOT NULL,
	"price" integer NOT NULL,
	"original_price" integer NOT NULL,
	"category" varchar(100) DEFAULT 'Luxury Cruise',
	"rating" real DEFAULT 4.9 NOT NULL,
	"reviews_count" integer DEFAULT 0 NOT NULL,
	"image" text NOT NULL,
	"banner_image" text,
	"gallery" jsonb DEFAULT '[]'::jsonb,
	"status" varchar(50) DEFAULT 'Active' NOT NULL,
	"max_guests" integer DEFAULT 40 NOT NULL,
	"departure" varchar(255) NOT NULL,
	"pickup_drop" text,
	"meals_summary" text,
	"min_group_size" varchar(100) DEFAULT 'Min 2 People',
	"overview" text,
	"highlight_quote" text,
	"itinerary" jsonb DEFAULT '[]'::jsonb,
	"food_menu" jsonb DEFAULT '[]'::jsonb,
	"inclusions" jsonb DEFAULT '[]'::jsonb,
	"exclusions" jsonb DEFAULT '[]'::jsonb,
	"things_to_carry" jsonb DEFAULT '[]'::jsonb,
	"child_policy" jsonb DEFAULT '[]'::jsonb,
	"important_notes" jsonb DEFAULT '[]'::jsonb,
	"helpline_phone" varchar(50) DEFAULT '+91 70014 03498',
	"featured" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "tour_packages_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "admin_password_resets" ADD CONSTRAINT "admin_password_resets_admin_id_admin_users_id_fk" FOREIGN KEY ("admin_id") REFERENCES "public"."admin_users"("id") ON DELETE cascade ON UPDATE no action;