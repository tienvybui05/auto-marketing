-- AlterTable
ALTER TABLE "tenant_settings" ADD COLUMN     "ai_provider" TEXT DEFAULT 'gemini',
ADD COLUMN     "gemini_api_key" TEXT;
