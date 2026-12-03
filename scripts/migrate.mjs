import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import pg from 'pg';
const { Pool } = pg;
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: true } : undefined });
try {
  await pool.query('CREATE TABLE IF NOT EXISTS schema_migrations (filename TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW())');
  for (const filename of ['001_initial_schema.sql', '002_auth_roles.sql', '003_hosting_infrastructure.sql', '004_provisioning_worker.sql', '005_customer_hosting_advanced.sql', '006_domains_dns_management.sql', '007_domain_provider_engine.sql', '008_billing_payments.sql', '009_subscriptions_finance_admin.sql', '010_payment_gateway_operations.sql', '011_support_center_advanced.sql', '012_live_chat_ai_assist.sql', '013_realtime_ai_intelligence.sql', '014_support_operations.sql', '015_notifications_omnichannel.sql', '016_admin_control_center.sql', '017_analytics_business_intelligence.sql', '018_security_compliance.sql', '019_infrastructure_monitoring.sql', '020_incident_response_automation.sql', '021_backup_disaster_recovery.sql', '022_status_page_sla.sql', '023_sla_service_credits.sql', '024_customer_sla_self_service.sql', '025_customer_health_center.sql','026_privacy_data_rights.sql','027_webhooks_integrations.sql', '028_api_keys_developer_access.sql', '029_api_rate_limiting_usage.sql', '030_developer_apps_oauth.sql','031_oauth_token_lifecycle.sql', '032_oauth_security_hardening.sql', '033_oauth_consent_audit.sql',
  '034_oauth_app_lifecycle.sql']) {
    const exists = await pool.query('SELECT 1 FROM schema_migrations WHERE filename=$1', [filename]);
    if (exists.rowCount) { console.log(`skip ${filename}`); continue; }
    const sql = await readFile(resolve('database/migrations', filename), 'utf8');
    const client = await pool.connect();
    try { await client.query('BEGIN'); await client.query(sql); await client.query('INSERT INTO schema_migrations(filename) VALUES($1)', [filename]); await client.query('COMMIT'); console.log(`applied ${filename}`); }
    catch (error) { await client.query('ROLLBACK'); throw error; }
    finally { client.release(); }
  }
} finally { await pool.end(); }
