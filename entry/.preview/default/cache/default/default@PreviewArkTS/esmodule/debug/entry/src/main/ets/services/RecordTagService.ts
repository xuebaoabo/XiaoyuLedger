import type common from "@ohos:app.ability.common";
import preferences from "@ohos:data.preferences";
import type { RecordTagModel } from '../models/RecordTagModel';
import { MockData } from "@normalized:N&&&entry/src/main/ets/mock/MockData&";
import { AppTheme } from "@normalized:N&&&entry/src/main/ets/theme/AppTheme&";
// RecordTagService 负责账单标签的本地持久化和通用查询。
export class RecordTagService {
    private static readonly storeName: string = 'xiaoyu_record_tag_store';
    private static readonly tagsKey: string = 'record_tags';
    static readonly maxTagCount: number = 20;
    static readonly maxSelectedCount: number = 3;
    // createDefaultTags 创建首次使用的默认标签。
    static createDefaultTags(): RecordTagModel[] {
        let nowText = MockData.getCurrentDateText() + ' 00:00:00';
        return [
            { id: 'tag-reimburse', name: '报销', color: AppTheme.colors.softGreen, sort: 1, isEnabled: true, createdAt: nowText, updatedAt: nowText },
            { id: 'tag-family', name: '家庭', color: AppTheme.colors.warmYellow, sort: 2, isEnabled: true, createdAt: nowText, updatedAt: nowText },
            { id: 'tag-travel', name: '旅行', color: AppTheme.colors.skyBlue, sort: 3, isEnabled: true, createdAt: nowText, updatedAt: nowText },
            { id: 'tag-work', name: '工作', color: AppTheme.colors.softPurple, sort: 4, isEnabled: true, createdAt: nowText, updatedAt: nowText }
        ];
    }
    // loadTags 从本地偏好存储读取账单标签。
    static async loadTags(context: common.Context): Promise<RecordTagModel[]> {
        let store = await preferences.getPreferences(context, RecordTagService.storeName);
        let savedValue = await store.get(RecordTagService.tagsKey, '');
        if (typeof savedValue === 'string' && savedValue.length > 0) {
            try {
                let savedTags = JSON.parse(savedValue) as RecordTagModel[];
                let tags = RecordTagService.normalizeTags(savedTags);
                if (tags.length > 0) {
                    return tags;
                }
            }
            catch (error) {
                await RecordTagService.saveTags(context, RecordTagService.createDefaultTags());
            }
        }
        let defaultTags = RecordTagService.createDefaultTags();
        await RecordTagService.saveTags(context, defaultTags);
        return defaultTags;
    }
    // saveTags 将账单标签写入本地偏好存储。
    static async saveTags(context: common.Context, tags: RecordTagModel[]): Promise<void> {
        let store = await preferences.getPreferences(context, RecordTagService.storeName);
        await store.put(RecordTagService.tagsKey, JSON.stringify(RecordTagService.normalizeTags(tags)));
        await store.flush();
    }
    // getEnabledTags 返回启用中的标签。
    static getEnabledTags(tags: RecordTagModel[]): RecordTagModel[] {
        let enabledTags: RecordTagModel[] = [];
        tags.forEach((tag: RecordTagModel) => {
            if (tag.isEnabled) {
                enabledTags.push(RecordTagService.copyTag(tag));
            }
        });
        enabledTags.sort((left: RecordTagModel, right: RecordTagModel) => left.sort - right.sort);
        return enabledTags;
    }
    // getTagNames 按标签 ID 返回展示名称。
    static getTagNames(tags: RecordTagModel[], tagIds: string[]): string {
        let names: string[] = [];
        tagIds.forEach((tagId: string) => {
            tags.forEach((tag: RecordTagModel) => {
                if (tag.id === tagId) {
                    names.push(tag.name);
                }
            });
        });
        return names.join('，');
    }
    // normalizeSelectedTagIds 清理已选标签，限制为启用标签和最大选择数。
    static normalizeSelectedTagIds(tags: RecordTagModel[], selectedTagIds: string[]): string[] {
        let normalizedIds: string[] = [];
        selectedTagIds.forEach((tagId: string) => {
            if (normalizedIds.length >= RecordTagService.maxSelectedCount) {
                return;
            }
            let available = false;
            tags.forEach((tag: RecordTagModel) => {
                if (tag.id === tagId && tag.isEnabled) {
                    available = true;
                }
            });
            if (available && normalizedIds.indexOf(tagId) < 0) {
                normalizedIds.push(tagId);
            }
        });
        return normalizedIds;
    }
    // copyTag 复制标签对象，避免页面状态被原地修改。
    static copyTag(tag: RecordTagModel): RecordTagModel {
        let copied: RecordTagModel = {
            id: tag.id,
            name: tag.name,
            color: tag.color,
            sort: tag.sort,
            isEnabled: tag.isEnabled,
            createdAt: tag.createdAt,
            updatedAt: tag.updatedAt
        };
        return copied;
    }
    // normalizeTags 清理标签数据并按排序值排列。
    static normalizeTags(tags: RecordTagModel[]): RecordTagModel[] {
        let normalizedTags: RecordTagModel[] = [];
        tags.forEach((tag: RecordTagModel, index: number) => {
            let tagName = tag.name.trim();
            if (tag.id.length === 0 || tagName.length === 0) {
                return;
            }
            let nowText = MockData.getCurrentDateText() + ' 00:00:00';
            let normalized: RecordTagModel = {
                id: tag.id,
                name: tagName,
                color: tag.color.length > 0 ? tag.color : AppTheme.colors.lightOrangeBackground,
                sort: tag.sort > 0 ? tag.sort : index + 1,
                isEnabled: tag.isEnabled !== false,
                createdAt: tag.createdAt.length > 0 ? tag.createdAt : nowText,
                updatedAt: tag.updatedAt.length > 0 ? tag.updatedAt : nowText
            };
            normalizedTags.push(normalized);
        });
        normalizedTags.sort((left: RecordTagModel, right: RecordTagModel) => left.sort - right.sort);
        if (normalizedTags.length > RecordTagService.maxTagCount) {
            return normalizedTags.slice(0, RecordTagService.maxTagCount);
        }
        return normalizedTags;
    }
}
