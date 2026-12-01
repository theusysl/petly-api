ALTER TABLE "public"."Pet" ADD COLUMN "photoUrls" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
UPDATE "public"."Pet" SET "photoUrls" = ARRAY["photoUrl"] WHERE "photoUrl" IS NOT NULL AND cardinality("photoUrls") = 0;
