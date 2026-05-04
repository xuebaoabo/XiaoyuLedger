import type common from "@ohos:app.ability.common";
import preferences from "@ohos:data.preferences";
import type { RecordTemplateModel } from '../models/RecordTemplateModel';
import { RecordType } from "@normalized:N&&&entry/src/main/ets/models/RecordModel&";
import { MockData } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/theme/AppTheme&";
// RecordTemplateService 负责账单模板的本地持久化和数据清理。
export class RecordTemplateService {
    private static readonly storeName: string = 'xiaoyu_record_template_store';
    private static readonly templatesKey: string = 'record_templates';
    static readonly maxTemplateCount: number = 20;
    // loadTemplates 从本地偏好存储读取账单模板。
    static async loadTemplates(context: common.Context): Promise<RecordTemplateModel[]> {
        let store = await preferences.getPreferences(context, RecordTemplateService.storeName);
        let savedValue = await store.get(RecordTemplateService.templatesKey, '');
        if (typeof savedValue === 'string' && savedValue.length > 0) {
            try {
                let savedTemplates = JSON.parse(savedValue) as RecordTemplateModel[];
                return RecordTemplateService.normalizeTemplates(savedTemplates);
            }
            catch (error) {
                await RecordTemplateService.saveTemplates(context, []);
            }
        }
        return [];
    }
    // saveTemplates 将账单模板写入本地偏好存储。
    static async saveTemplates(context: common.Context, templates: RecordTemplateModel[]): Promise<void> {
        let store = await preferences.getPreferences(context, RecordTemplateService.storeName);
        await store.put(RecordTemplateService.templatesKey, JSON.stringify(RecordTemplateService.normalizeTemplates(templates)));
        await store.flush();
    }
    // copyTemplate 复制模板对象，避免页面状态被原地修改。
    static copyTemplate(template: RecordTemplateModel): RecordTemplateModel {
        let copied: RecordTemplateModel = {
            id: template.id,
            name: template.name,
            type: template.type,
            amount: template.amount,
            categoryId: template.categoryId,
            categoryName: template.categoryName,
            categoryIcon: template.categoryIcon,
            categoryColor: template.categoryColor,
            accountId: template.accountId,
            accountName: template.accountName,
            remark: template.remark,
            sort: template.sort,
            createdAt: template.createdAt,
            updatedAt: template.updatedAt
        };
        return copied;
    }
    // normalizeTemplates 清理模板数据并按排序值排列。
    static normalizeTemplates(templates: RecordTemplateModel[]): RecordTemplateModel[] {
        let normalizedTemplates: RecordTemplateModel[] = [];
        templates.forEach((template: RecordTemplateModel, index: number) => {
            if (template.id.length === 0 || template.amount <= 0 ||
                template.categoryId.length === 0 || template.accountId.length === 0) {
                return;
            }
            let templateType = RecordTemplateService.normalizeType(template.type);
            let normalized: RecordTemplateModel = {
                id: template.id,
                name: template.name.trim().length > 0 ? template.name.trim() : template.categoryName,
                type: templateType,
                amount: isNaN(template.amount) ? 0 : template.amount,
                categoryId: template.categoryId,
                categoryName: template.categoryName.length > 0 ? template.categoryName : '分类',
                categoryIcon: template.categoryIcon.length > 0 ? template.categoryIcon : '类',
                categoryColor: template.categoryColor.length > 0 ? template.categoryColor : AppTheme.colors.lightOrangeBackground,
                accountId: template.accountId,
                accountName: template.accountName.length > 0 ? template.accountName : '账户',
                remark: template.remark,
                sort: template.sort > 0 ? template.sort : index + 1,
                createdAt: template.createdAt.length > 0 ? template.createdAt : MockData.getCurrentDateText() + ' 00:00:00',
                updatedAt: template.updatedAt.length > 0 ? template.updatedAt : MockData.getCurrentDateText() + ' 00:00:00'
            };
            if (normalized.amount > 0) {
                normalizedTemplates.push(normalized);
            }
        });
        normalizedTemplates.sort((left: RecordTemplateModel, right: RecordTemplateModel) => left.sort - right.sort);
        if (normalizedTemplates.length > RecordTemplateService.maxTemplateCount) {
            return normalizedTemplates.slice(0, RecordTemplateService.maxTemplateCount);
        }
        return normalizedTemplates;
    }
    // normalizeType 兼容异常类型字段。
    private static normalizeType(type: RecordType): RecordType {
        if (type === RecordType.Income) {
            return RecordType.Income;
        }
        if (type === RecordType.Transfer) {
            return RecordType.Transfer;
        }
        return RecordType.Expense;
    }
}
