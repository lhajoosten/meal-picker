CREATE TYPE "public"."notification_status" AS ENUM('pending', 'sent', 'failed', 'uncertain');--> statement-breakpoint
CREATE TABLE "notification_outbox" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"orderId" uuid NOT NULL,
	"replacesId" uuid,
	"recipient" text,
	"subject" text,
	"body" text,
	"status" "notification_status" DEFAULT 'pending' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"availableAt" timestamp with time zone DEFAULT now() NOT NULL,
	"leaseUntil" timestamp with time zone,
	"claimToken" uuid,
	"failureReason" text,
	"terminalAt" timestamp with time zone,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "notification_outbox_replacesId_unique" UNIQUE("replacesId"),
	CONSTRAINT "notification_attempts" CHECK ("notification_outbox"."attempts" >= 0),
	CONSTRAINT "notification_lease" CHECK (("notification_outbox"."claimToken" is null) = ("notification_outbox"."leaseUntil" is null)),
	CONSTRAINT "notification_content" CHECK ("notification_outbox"."status" <> 'pending' or ("notification_outbox"."recipient" is not null and "notification_outbox"."subject" is not null and "notification_outbox"."body" is not null)),
	CONSTRAINT "notification_terminal" CHECK (("notification_outbox"."status" = 'pending') = ("notification_outbox"."terminalAt" is null))
);
--> statement-breakpoint
ALTER TABLE "notification_outbox" ADD CONSTRAINT "notification_outbox_orderId_orders_id_fk" FOREIGN KEY ("orderId") REFERENCES "public"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification_outbox" ADD CONSTRAINT "notification_outbox_replacesId_notification_outbox_id_fk" FOREIGN KEY ("replacesId") REFERENCES "public"."notification_outbox"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "notification_outbox_status_availableAt_index" ON "notification_outbox" USING btree ("status","availableAt");--> statement-breakpoint
CREATE INDEX "notification_outbox_orderId_index" ON "notification_outbox" USING btree ("orderId");