ALTER TABLE "Order" ADD COLUMN "customerName" TEXT NOT NULL;
ALTER TABLE "Order" ADD COLUMN "customerCpf" TEXT NOT NULL;
CREATE INDEX "Order_customerCpf_idx" ON "Order"("customerCpf");
