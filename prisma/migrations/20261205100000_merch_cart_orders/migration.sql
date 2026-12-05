ALTER TABLE "OrderItem" ADD COLUMN "merchId" TEXT;

CREATE INDEX "OrderItem_merchId_idx" ON "OrderItem"("merchId");

ALTER TABLE "OrderItem"
ADD CONSTRAINT "OrderItem_merchId_fkey"
FOREIGN KEY ("merchId") REFERENCES "Merch"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
