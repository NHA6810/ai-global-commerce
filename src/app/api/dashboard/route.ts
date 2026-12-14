import { NextResponse } from 'next/server';
import { getDashboardStats } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const stats = await getDashboardStats();
    return NextResponse.json({ stats, sample: false });
  } catch (e) {
    console.error('[dashboard] 统计查询失败:', e);
    // 数据库为空或暂不可用时返回空统计，由前端展示示例数据提示
    return NextResponse.json(
      {
        stats: {
          totalProducts: 0,
          targetCountries: 0,
          potentialBuyers: 0,
          verifiedCompanies: 0,
          emailsPrepared: 0,
          emailsSent: 0,
          buyerReplies: 0,
          activeOpportunities: 0,
          quotations: 0,
          orders: 0,
          pipeline: 0,
        },
        sample: true,
      },
      { status: 200 },
    );
  }
}
