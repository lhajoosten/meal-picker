CREATE TYPE "public"."account_role" AS ENUM('admin', 'user');--> statement-breakpoint
CREATE TYPE "public"."auth_ceremony_kind" AS ENUM('setup', 'sign_in');--> statement-breakpoint
CREATE TABLE "auth_accounts" (
	"id" uuid PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"role" "account_role" NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "auth_ceremonies" (
	"digest" text PRIMARY KEY NOT NULL,
	"kind" "auth_ceremony_kind" NOT NULL,
	"challenge" text NOT NULL,
	"accountId" uuid,
	"accountName" text,
	"expiresAt" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "auth_installations" (
	"id" text PRIMARY KEY NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "auth_passkeys" (
	"id" text PRIMARY KEY NOT NULL,
	"accountId" uuid NOT NULL,
	"publicKey" text NOT NULL,
	"counter" bigint NOT NULL,
	"deviceType" text NOT NULL,
	"backedUp" boolean NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "auth_sessions" (
	"digest" text PRIMARY KEY NOT NULL,
	"accountId" uuid NOT NULL,
	"expiresAt" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "auth_passkeys" ADD CONSTRAINT "auth_passkeys_accountId_auth_accounts_id_fk" FOREIGN KEY ("accountId") REFERENCES "public"."auth_accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth_sessions" ADD CONSTRAINT "auth_sessions_accountId_auth_accounts_id_fk" FOREIGN KEY ("accountId") REFERENCES "public"."auth_accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "auth_ceremonies_expiresAt_index" ON "auth_ceremonies" USING btree ("expiresAt");--> statement-breakpoint
CREATE INDEX "auth_passkeys_accountId_index" ON "auth_passkeys" USING btree ("accountId");--> statement-breakpoint
CREATE INDEX "auth_sessions_accountId_index" ON "auth_sessions" USING btree ("accountId");--> statement-breakpoint
CREATE INDEX "auth_sessions_expiresAt_index" ON "auth_sessions" USING btree ("expiresAt");