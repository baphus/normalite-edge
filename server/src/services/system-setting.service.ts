import prisma from '../config/db';
import { TtlCache } from '../utils/ttlCache';

const SETTINGS_ROW_ID = 1;
const SETTINGS_TTL_MS = 30_000;

interface SystemSettings {
    enforceExamSingleTab: boolean;
    tabSwitchGraceSeconds: number;
    updatedAt: Date;
}

const settingsCache = new TtlCache<SystemSettings>();

export class SystemSettingService {
    async getSettings(): Promise<SystemSettings> {
        return settingsCache.getOrSet('global', SETTINGS_TTL_MS, () => this.loadSettings());
    }

    private async loadSettings(): Promise<SystemSettings> {
        const rows = await prisma.$queryRaw<Array<{
            enforce_exam_single_tab: boolean;
            tab_switch_grace_seconds: number;
            updated_at: Date;
        }>>`
            SELECT enforce_exam_single_tab, tab_switch_grace_seconds, updated_at
            FROM system_settings
            WHERE id = ${SETTINGS_ROW_ID}
            LIMIT 1
        `;

        if (rows.length === 0) {
            await prisma.$executeRaw`
                INSERT INTO system_settings (id, enforce_exam_single_tab, tab_switch_grace_seconds, created_at, updated_at)
                VALUES (${SETTINGS_ROW_ID}, false, 5, NOW(), NOW())
                ON CONFLICT (id) DO NOTHING
            `;

            return {
                enforceExamSingleTab: false,
                tabSwitchGraceSeconds: 5,
                updatedAt: new Date(),
            };
        }

        return {
            enforceExamSingleTab: Boolean(rows[0].enforce_exam_single_tab),
            tabSwitchGraceSeconds: Math.max(1, Math.min(30, Math.round(Number(rows[0].tab_switch_grace_seconds || 5)))),
            updatedAt: rows[0].updated_at,
        };
    }

    async updateSettings(data: { enforceExamSingleTab: boolean; tabSwitchGraceSeconds: number }) {
        const safeTabSwitchGraceSeconds = Math.max(1, Math.min(30, Math.round(Number(data.tabSwitchGraceSeconds || 5))));

        await prisma.$executeRaw`
            INSERT INTO system_settings (id, enforce_exam_single_tab, tab_switch_grace_seconds, created_at, updated_at)
            VALUES (${SETTINGS_ROW_ID}, ${data.enforceExamSingleTab}, ${safeTabSwitchGraceSeconds}, NOW(), NOW())
            ON CONFLICT (id)
            DO UPDATE SET
                enforce_exam_single_tab = EXCLUDED.enforce_exam_single_tab,
                tab_switch_grace_seconds = EXCLUDED.tab_switch_grace_seconds,
                updated_at = NOW()
        `;

        const rows = await prisma.$queryRaw<Array<{
            enforce_exam_single_tab: boolean;
            tab_switch_grace_seconds: number;
            updated_at: Date;
        }>>`
            SELECT enforce_exam_single_tab, tab_switch_grace_seconds, updated_at
            FROM system_settings
            WHERE id = ${SETTINGS_ROW_ID}
            LIMIT 1
        `;

        const row = rows[0];
        const settings = {
            enforceExamSingleTab: Boolean(row?.enforce_exam_single_tab),
            tabSwitchGraceSeconds: Math.max(1, Math.min(30, Math.round(Number(row?.tab_switch_grace_seconds || 5)))),
            updatedAt: row?.updated_at || new Date(),
        };
        settingsCache.set('global', settings, SETTINGS_TTL_MS);
        return settings;
    }
}

export const systemSettingService = new SystemSettingService();
