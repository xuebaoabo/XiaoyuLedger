import { AccountModel } from '../models/AccountModel';
import { LedgerRecord, RecordType } from '../models/RecordModel';
import { AccountService } from './AccountService';
import { MockData } from '../mock/MockData';

// NetAssetOverview 首页净资产概览数据结构。
export interface NetAssetOverview {
  currentNetAsset: number;
  currentTotalAsset: number;
  currentTotalLiability: number;
  monthChange: number;
  compareText: string;
  compareAmount: number;
  recentTwoMonths: NetAssetPoint[];
}

// NetAssetPoint 单月净资产数据点。
export interface NetAssetPoint {
  month: string;
  label: string;
  netAsset: number;
}

// NetAssetMonthDetail 月度净资产明细。
export interface NetAssetMonthDetail {
  yearMonth: string;
  monthLabel: string;
  totalAsset: number;
  totalLiability: number;
  netAsset: number;
  monthChange: number;
}

// DedupResult buildDedupedPoints 的返回结构。
interface DedupResult {
  points: NetAssetPoint[];
  currentMonthKey: string;
}

// NetAssetService 集中封装净资产计算逻辑。
export class NetAssetService {
  // getCurrentNetAsset 从账户余额计算当前净资产。
  static getCurrentNetAsset(accounts: AccountModel[]): number {
    return AccountService.getNetAssets(accounts);
  }

  // getCurrentTotalAsset 从账户余额计算当前总资产。
  static getCurrentTotalAsset(accounts: AccountModel[]): number {
    return AccountService.getTotalAssets(accounts);
  }

  // getCurrentTotalLiability 从账户余额计算当前总负债。
  static getCurrentTotalLiability(accounts: AccountModel[]): number {
    return AccountService.getTotalDebt(accounts);
  }

  // getAllMonthlyNetAssets 从账单记录计算每个月的累计净资产（升序）。
  static getAllMonthlyNetAssets(records: LedgerRecord[]): NetAssetPoint[] {
    let monthKeys: string[] = [];
    let monthChangeMap = new Map<string, number>();

    records.forEach((record: LedgerRecord) => {
      if (record.isDeleted) {
        return;
      }
      let monthKey = record.recordTime.substring(0, 7);
      if (!monthChangeMap.has(monthKey)) {
        monthChangeMap.set(monthKey, 0);
        monthKeys.push(monthKey);
      }
      let currentChange = monthChangeMap.get(monthKey)!;
      if (record.type === RecordType.Income) {
        monthChangeMap.set(monthKey, currentChange + record.amount);
      } else if (record.type === RecordType.Expense) {
        monthChangeMap.set(monthKey, currentChange - record.amount);
      }
    });

    monthKeys.sort((left: string, right: string) => left.localeCompare(right));

    let points: NetAssetPoint[] = [];
    let cumulative = 0;
    monthKeys.forEach((monthKey: string) => {
      let change = monthChangeMap.get(monthKey)!;
      cumulative += change;
      let label = NetAssetService.formatMonthLabel(monthKey);
      points.push({
        month: monthKey,
        label: label,
        netAsset: cumulative
      });
    });
    return points;
  }

  // buildDedupedPoints 根据历史累计数据 + 账户余额，生成去重后的完整月份列表（升序）。
  private static buildDedupedPoints(accounts: AccountModel[], records: LedgerRecord[]): DedupResult {
    let allPoints = NetAssetService.getAllMonthlyNetAssets(records);

    let currentNetAsset = NetAssetService.getCurrentNetAsset(accounts);
    let now = new Date();
    let currentMonthKey = now.getFullYear().toString() + '-' +
      ((now.getMonth() + 1) < 10 ? '0' : '') + (now.getMonth() + 1).toString();
    let currentLabel = NetAssetService.formatMonthLabel(currentMonthKey);

    let result: NetAssetPoint[] = [];
    let hasCurrentMonth = false;

    allPoints.forEach((point: NetAssetPoint) => {
      if (point.month === currentMonthKey) {
        result.push({
          month: currentMonthKey,
          label: currentLabel,
          netAsset: currentNetAsset
        });
        hasCurrentMonth = true;
      } else {
        result.push(point);
      }
    });

    if (!hasCurrentMonth) {
      result.push({
        month: currentMonthKey,
        label: currentLabel,
        netAsset: currentNetAsset
      });
    }

    // 确保月份连续：填补无账单的空月份，净资产继承上月值
    result.sort((a: NetAssetPoint, b: NetAssetPoint) => a.month.localeCompare(b.month));
    let filledResult: NetAssetPoint[] = [];
    let lastNetAsset = 0;
    if (result.length > 0) {
      let firstMonth = result[0].month;
      let lastMonth = result[result.length - 1].month;
      let cursor = new Date(
        parseInt(firstMonth.substring(0, 4)),
        parseInt(firstMonth.substring(5, 7)) - 1,
        1
      );
      let endDate = new Date(
        parseInt(lastMonth.substring(0, 4)),
        parseInt(lastMonth.substring(5, 7)) - 1 + 1,
        0
      );
      let existingMap = new Map<string, NetAssetPoint>();
      result.forEach((p: NetAssetPoint) => existingMap.set(p.month, p));

      while (cursor <= endDate) {
        let monthKey = cursor.getFullYear().toString() + '-' +
          ((cursor.getMonth() + 1) < 10 ? '0' : '') + (cursor.getMonth() + 1).toString();
        if (existingMap.has(monthKey)) {
          let p = existingMap.get(monthKey)!;
          filledResult.push(p);
          lastNetAsset = p.netAsset;
        } else {
          filledResult.push({
            month: monthKey,
            label: NetAssetService.formatMonthLabel(monthKey),
            netAsset: lastNetAsset
          });
        }
        cursor.setMonth(cursor.getMonth() + 1);
      }
    }

    let dedupResult: DedupResult = { points: filledResult, currentMonthKey: currentMonthKey };
    return dedupResult;
  }

  // getNetAssetOverview 生成首页净资产概览数据。
  static getNetAssetOverview(accounts: AccountModel[], records: LedgerRecord[]): NetAssetOverview {
    let currentNetAsset = NetAssetService.getCurrentNetAsset(accounts);
    let currentTotalAsset = NetAssetService.getCurrentTotalAsset(accounts);
    let currentTotalLiability = NetAssetService.getCurrentTotalLiability(accounts);
    let allMonthlyPoints = NetAssetService.getAllMonthlyNetAssets(records);

    let monthChange = 0;
    let compareText = '较上月持平';
    let compareAmount = 0;

    if (allMonthlyPoints.length > 0) {
      let lastMonthPoint = allMonthlyPoints[allMonthlyPoints.length - 1];
      monthChange = currentNetAsset - lastMonthPoint.netAsset;
      compareAmount = monthChange;

      if (monthChange > 0) {
        compareText = '较上月增加';
      } else if (monthChange < 0) {
        compareText = '较上月减少';
      }
    }

    // 最近两个月趋势数据
    let recentTwoMonths: NetAssetPoint[] = [];
    if (allMonthlyPoints.length >= 1) {
      recentTwoMonths.push(allMonthlyPoints[allMonthlyPoints.length - 1]);
    }
    let now = new Date();
    let currentMonthKey = now.getFullYear().toString() + '-' +
      ((now.getMonth() + 1) < 10 ? '0' : '') + (now.getMonth() + 1).toString();
    recentTwoMonths.push({
      month: currentMonthKey,
      label: NetAssetService.formatMonthLabel(currentMonthKey),
      netAsset: currentNetAsset
    });

    return {
      currentNetAsset: currentNetAsset,
      currentTotalAsset: currentTotalAsset,
      currentTotalLiability: currentTotalLiability,
      monthChange: monthChange,
      compareText: compareText,
      compareAmount: compareAmount,
      recentTwoMonths: recentTwoMonths
    };
  }

  // getMonthDetails 生成月度净资产明细列表（倒序，最新月份在前）。
  static getMonthDetails(accounts: AccountModel[], records: LedgerRecord[],
    monthCount: number): NetAssetMonthDetail[] {
    let dedupResult = NetAssetService.buildDedupedPoints(accounts, records);
    let points = dedupResult.points;
    let currentMonthKey = dedupResult.currentMonthKey;

    // 按时间范围截取
    let rangePoints: NetAssetPoint[];
    if (monthCount <= 0 || monthCount >= points.length) {
      rangePoints = points;
    } else {
      rangePoints = points.slice(points.length - monthCount);
    }

    let currentTotalAsset = NetAssetService.getCurrentTotalAsset(accounts);
    let currentTotalLiability = NetAssetService.getCurrentTotalLiability(accounts);

    // 按升序生成明细
    let details: NetAssetMonthDetail[] = [];
    rangePoints.forEach((point: NetAssetPoint, index: number) => {
      let prevNetAsset = index > 0 ? rangePoints[index - 1].netAsset : 0;
      let isCurrentMonth = point.month === currentMonthKey;

      details.push({
        yearMonth: point.month,
        monthLabel: point.label,
        totalAsset: isCurrentMonth ? currentTotalAsset : 0,
        totalLiability: isCurrentMonth ? currentTotalLiability : 0,
        netAsset: point.netAsset,
        monthChange: point.netAsset - prevNetAsset
      });
    });

    // 倒序排列（最新月份在前）
    details.reverse();
    return details;
  }

  // getTrendPoints 获取趋势图数据点（升序，按时间范围）。
  // 若无账单的月份自动填充，继承上月净资产值。
  static getTrendPoints(accounts: AccountModel[], records: LedgerRecord[],
    monthCount: number): NetAssetPoint[] {
    let dedupResult = NetAssetService.buildDedupedPoints(accounts, records);
    let points = dedupResult.points;
    let currentMonthKey = dedupResult.currentMonthKey;

    if (monthCount <= 0) {
      return points;
    }

    let existingMap = new Map<string, NetAssetPoint>();
    points.forEach((point: NetAssetPoint) => {
      existingMap.set(point.month, point);
    });

    let firstNetAsset = points.length > 0 ? points[0].netAsset : NetAssetService.getCurrentNetAsset(accounts);
    let lastNetAsset = firstNetAsset;
    let result: NetAssetPoint[] = [];
    let cursor = new Date(
      parseInt(currentMonthKey.substring(0, 4)),
      parseInt(currentMonthKey.substring(5, 7)) - 1,
      1
    );
    cursor.setMonth(cursor.getMonth() - monthCount + 1);

    // 固定按当前月往前补足连续月份，确保近一年始终显示12个月X轴。
    for (let i = 0; i < monthCount; i++) {
      let monthKey = cursor.getFullYear().toString() + '-' +
        ((cursor.getMonth() + 1) < 10 ? '0' : '') + (cursor.getMonth() + 1).toString();
      if (existingMap.has(monthKey)) {
        let point = existingMap.get(monthKey)!;
        result.push(point);
        lastNetAsset = point.netAsset;
      } else {
        result.push({
          month: monthKey,
          label: NetAssetService.formatMonthLabel(monthKey),
          netAsset: lastNetAsset
        });
      }
      cursor.setMonth(cursor.getMonth() + 1);
    }

    return result;
  }

  // formatMonthLabel 将 yyyy-MM 格式化为展示用的月份标签。
  static formatMonthLabel(monthKey: string): string {
    let parts = monthKey.split('-');
    if (parts.length < 2) {
      return monthKey;
    }
    return Number(parts[1]).toString() + '月';
  }

  // formatAmount 统一保留两位小数。
  static formatAmount(amount: number): string {
    return MockData.formatAmount(amount);
  }

  // formatAmountCompact Y轴标签用紧凑格式，过万不切换单位。
  static formatAmountCompact(amount: number): string {
    let absAmount = Math.abs(amount);
    let sign = amount < 0 ? '-' : '';
    return sign + Math.round(absAmount).toString();
  }
}
