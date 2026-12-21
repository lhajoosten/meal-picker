CREATE TYPE "public"."order_channel" AS ENUM('online', 'telephone');--> statement-breakpoint
CREATE TYPE "public"."order_status" AS ENUM('confirmed', 'cancelled');--> statement-breakpoint
CREATE TABLE "kitchens" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "meals" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kitchenId" uuid NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"ingredients" text NOT NULL,
	"allergens" text[] NOT NULL,
	"archived" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "menu_days" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kitchenId" uuid NOT NULL,
	"collectionDate" date NOT NULL,
	"capacity" integer NOT NULL,
	"sold" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "menu_days_kitchenId_collectionDate_unique" UNIQUE("kitchenId","collectionDate"),
	CONSTRAINT "menu_day_capacity" CHECK ("menu_days"."capacity" > 0 and "menu_days"."sold" between 0 and "menu_days"."capacity")
);
--> statement-breakpoint
CREATE TABLE "menu_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"dayId" uuid NOT NULL,
	"mealId" uuid NOT NULL,
	"priceCents" integer NOT NULL,
	"capacity" integer NOT NULL,
	"sold" integer DEFAULT 0 NOT NULL,
	"published" boolean DEFAULT false NOT NULL,
	"salesOpen" boolean DEFAULT true NOT NULL,
	CONSTRAINT "menu_items_dayId_mealId_unique" UNIQUE("dayId","mealId"),
	CONSTRAINT "menu_item_capacity" CHECK ("menu_items"."capacity" > 0 and "menu_items"."sold" between 0 and "menu_items"."capacity"),
	CONSTRAINT "menu_item_price" CHECK ("menu_items"."priceCents" > 0)
);
--> statement-breakpoint
CREATE TABLE "order_edits" (
	"orderId" uuid NOT NULL,
	"idempotencyKey" uuid NOT NULL,
	"requestHash" text NOT NULL,
	"resultVersion" integer NOT NULL,
	"resultStatus" "order_status" NOT NULL,
	"resultTotalCents" bigint NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "order_edits_orderId_idempotencyKey_unique" UNIQUE("orderId","idempotencyKey")
);
--> statement-breakpoint
CREATE TABLE "order_lines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"orderId" uuid NOT NULL,
	"menuItemId" uuid NOT NULL,
	"quantity" integer NOT NULL,
	"cancelledQuantity" integer DEFAULT 0 NOT NULL,
	"unitPriceCents" integer NOT NULL,
	"mealName" text NOT NULL,
	"mealDescription" text NOT NULL,
	"ingredients" text NOT NULL,
	"allergens" text[] NOT NULL,
	CONSTRAINT "order_line_quantity" CHECK ("order_lines"."quantity" > 0 and "order_lines"."cancelledQuantity" between 0 and "order_lines"."quantity"),
	CONSTRAINT "order_line_price" CHECK ("order_lines"."unitPriceCents" > 0)
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customerId" uuid NOT NULL,
	"createdBy" uuid NOT NULL,
	"dayId" uuid NOT NULL,
	"channel" "order_channel" NOT NULL,
	"idempotencyKey" uuid NOT NULL,
	"requestHash" text NOT NULL,
	"contactEmail" text NOT NULL,
	"status" "order_status" DEFAULT 'confirmed' NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"totalCents" bigint DEFAULT 0 NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "orders_customerId_idempotencyKey_unique" UNIQUE("customerId","idempotencyKey"),
	CONSTRAINT "order_total" CHECK ("orders"."totalCents" >= 0),
	CONSTRAINT "order_version" CHECK ("orders"."version" > 0)
);
--> statement-breakpoint
ALTER TABLE "meals" ADD CONSTRAINT "meals_kitchenId_kitchens_id_fk" FOREIGN KEY ("kitchenId") REFERENCES "public"."kitchens"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "menu_days" ADD CONSTRAINT "menu_days_kitchenId_kitchens_id_fk" FOREIGN KEY ("kitchenId") REFERENCES "public"."kitchens"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "menu_items" ADD CONSTRAINT "menu_items_dayId_menu_days_id_fk" FOREIGN KEY ("dayId") REFERENCES "public"."menu_days"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "menu_items" ADD CONSTRAINT "menu_items_mealId_meals_id_fk" FOREIGN KEY ("mealId") REFERENCES "public"."meals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_edits" ADD CONSTRAINT "order_edits_orderId_orders_id_fk" FOREIGN KEY ("orderId") REFERENCES "public"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_lines" ADD CONSTRAINT "order_lines_orderId_orders_id_fk" FOREIGN KEY ("orderId") REFERENCES "public"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_lines" ADD CONSTRAINT "order_lines_menuItemId_menu_items_id_fk" FOREIGN KEY ("menuItemId") REFERENCES "public"."menu_items"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_customerId_auth_accounts_id_fk" FOREIGN KEY ("customerId") REFERENCES "public"."auth_accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_createdBy_auth_accounts_id_fk" FOREIGN KEY ("createdBy") REFERENCES "public"."auth_accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_dayId_menu_days_id_fk" FOREIGN KEY ("dayId") REFERENCES "public"."menu_days"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "order_lines_orderId_index" ON "order_lines" USING btree ("orderId");--> statement-breakpoint
CREATE INDEX "order_lines_menuItemId_index" ON "order_lines" USING btree ("menuItemId");--> statement-breakpoint
CREATE INDEX "orders_dayId_index" ON "orders" USING btree ("dayId");