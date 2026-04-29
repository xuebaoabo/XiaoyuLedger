import { common } from '@kit.AbilityKit';
import { PageUi } from './PageUi';
import { RecordTemplateModel } from '../models/RecordTemplateModel';
import { RecordType } from '../models/RecordModel';
import { MockData } from '../mock/MockData';
import { RecordTemplateService } from '../services/RecordTemplateService';
import { AppTheme } from '../theme/AppTheme';

// RecordTemplateManagePage 展示和删除本地账单模板。
@Entry
@Component
struct RecordTemplateManagePage {
  @State templates: RecordTemplateModel[] = [];

  // aboutToAppear 进入页面时加载账单模板。
  aboutToAppear(): void {
    this.loadTemplates();
  }

  // loadTemplates 从本地存储加载账单模板。
  loadTemplates(): void {
    RecordTemplateService.loadTemplates(PageUi.getAbilityContext(this.getUIContext()))
      .then((templates: RecordTemplateModel[]) => {
        this.templates = templates;
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '模板加载失败');
      });
  }

  // deleteTemplate 删除指定账单模板。
  deleteTemplate(template: RecordTemplateModel): void {
    let nextTemplates = this.templates.filter((item: RecordTemplateModel) => item.id !== template.id);
    this.reorderAndSaveTemplates(nextTemplates, '模板已删除');
  }

  // reorderAndSaveTemplates 重新排序并保存模板列表。
  reorderAndSaveTemplates(templates: RecordTemplateModel[], successMessage: string): void {
    let sortedTemplates: RecordTemplateModel[] = [];
    templates.forEach((template: RecordTemplateModel, index: number) => {
      let copied = RecordTemplateService.copyTemplate(template);
      copied.sort = index + 1;
      sortedTemplates.push(copied);
    });
    let normalizedTemplates = RecordTemplateService.normalizeTemplates(sortedTemplates);
    this.templates = normalizedTemplates;
    RecordTemplateService.saveTemplates(PageUi.getAbilityContext(this.getUIContext()), normalizedTemplates)
      .then(() => {
        PageUi.showToast(this.getUIContext(), successMessage);
      })
      .catch(() => {
        PageUi.showToast(this.getUIContext(), '模板保存失败');
      });
  }

  // getAmountColor 返回模板金额颜色。
  getAmountColor(template: RecordTemplateModel): string {
    if (template.type === RecordType.Income) {
      return AppTheme.colors.incomeGreen;
    }
    if (template.type === RecordType.Transfer) {
      return AppTheme.colors.infoBlue;
    }
    return AppTheme.colors.expenseOrange;
  }

  // emptyTemplates 渲染没有模板时的空状态。
  @Builder
  emptyTemplates() {
    Column() {
      Text('模')
        .fontSize(24)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.primaryOrange)
        .textAlign(TextAlign.Center)
        .width(58)
        .height(58)
        .borderRadius(29)
        .backgroundColor(AppTheme.colors.lightOrangeBackground);
      Text('还没有账单模板')
        .fontSize(15)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.normalText)
        .margin({ top: 12 });
      Text('保存后会显示在这里')
        .fontSize(13)
        .fontColor(AppTheme.colors.secondaryText)
        .margin({ top: 6 });
    }
    .width('100%')
    .height(190)
    .justifyContent(FlexAlign.Center)
    .alignItems(HorizontalAlign.Center)
  }

  // templateRow 渲染单个账单模板。
  @Builder
  templateRow(template: RecordTemplateModel) {
    Row() {
      Text(template.categoryIcon)
        .fontSize(15)
        .fontWeight(FontWeight.Bold)
        .fontColor(AppTheme.colors.titleText)
        .textAlign(TextAlign.Center)
        .width(40)
        .height(40)
        .borderRadius(20)
        .backgroundColor(template.categoryColor);
      Column() {
        Text(template.name)
          .fontSize(15)
          .fontWeight(FontWeight.Bold)
          .fontColor(AppTheme.colors.titleText)
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis });
        Text(template.type + ' · ' + template.categoryName + ' · ' + template.accountName)
          .fontSize(12)
          .fontColor(AppTheme.colors.secondaryText)
          .margin({ top: 5 })
          .maxLines(1)
          .textOverflow({ overflow: TextOverflow.Ellipsis });
      }
      .layoutWeight(1)
      .alignItems(HorizontalAlign.Start)
      .margin({ left: 12 });
      Column() {
        Text('￥' + MockData.formatAmount(template.amount))
          .fontSize(14)
          .fontWeight(FontWeight.Bold)
          .fontColor(this.getAmountColor(template));
        Text('删除')
          .fontSize(12)
          .fontColor(AppTheme.colors.warningRed)
          .margin({ top: 6 })
          .onClick(() => this.deleteTemplate(template));
      }
      .alignItems(HorizontalAlign.End)
    }
    .width('100%')
    .padding({ top: 13, bottom: 13 })
    .alignItems(VerticalAlign.Center)
  }

  // build 组合账单模板管理页面。
  build() {
    Column() {
      Scroll() {
        Column() {
        Row() {
          Text('‹')
            .fontSize(30)
            .fontColor(AppTheme.colors.titleText)
            .width(40)
            .height(40)
            .textAlign(TextAlign.Center)
            .onClick(() => PageUi.back(this.getUIContext()));
          Text('账单模板')
            .fontSize(20)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText)
            .layoutWeight(1)
            .textAlign(TextAlign.Center);
          Blank().width(40);
        }
        .width('100%')
        .alignItems(VerticalAlign.Center)
        .margin({ bottom: 16 });

        Row() {
          Text('模板数量')
            .fontSize(16)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.titleText)
            .layoutWeight(1);
          Text(this.templates.length.toString() + '/' + RecordTemplateService.maxTemplateCount.toString())
            .fontSize(13)
            .fontWeight(FontWeight.Bold)
            .fontColor(AppTheme.colors.primaryOrange);
        }
        .width('100%')
        .padding(16)
        .backgroundColor(AppTheme.colors.lightOrangeBackground)
        .borderRadius(AppTheme.radius.card)
        .margin({ bottom: 16 });

        Column() {
          if (this.templates.length === 0) {
            this.emptyTemplates();
          } else {
            ForEach(this.templates, (template: RecordTemplateModel, index: number) => {
              this.templateRow(template);
              if (index < this.templates.length - 1) {
                Divider().height(1).color(AppTheme.colors.divider);
              }
            }, (template: RecordTemplateModel) => template.id)
          }
        }
        .width('100%')
        .padding({ left: 16, right: 16 })
        .backgroundColor(AppTheme.colors.cardBackground)
        .borderRadius(AppTheme.radius.card)
        .shadow({ radius: 10, color: AppTheme.colors.cardShadow, offsetX: 0, offsetY: 4 });
      }
        .width('100%')
        .constraintSize({ minHeight: '100%' })
        .padding({ left: 18, right: 18, top: 18, bottom: 22 })
      }
      .width('100%')
      .layoutWeight(1)
      .edgeEffect(EdgeEffect.None)
    }
    .width('100%')
    .height('100%')
    .backgroundColor(AppTheme.colors.appBackground)
  }
}
