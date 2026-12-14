import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { reply } = body;
    if (!reply) {
      return NextResponse.json({ error: 'Reply text is required' }, { status: 400 });
    }

    // 关键词规则分类（完整 LLM 分类由回复分析工作流执行）
    const text = reply.toLowerCase();
    let classification = 'No Response';
    if (/(price|cost|quote|多少钱|报价)/.test(text)) classification = 'Price Inquiry';
    else if (/(sample|样品)/.test(text)) classification = 'Sample Request';
    else if (/(technical|spec|规格|技术)/.test(text)) classification = 'Technical Inquiry';
    else if (/(quotation|rfq|报价单)/.test(text)) classification = 'Quotation Request';
    else if (/(negotiat|discount|议价|优惠)/.test(text)) classification = 'Negotiation';
    else if (/(not interested|no thanks|不需要|不感兴趣)/.test(text)) classification = 'Rejection';
    else if (/(interested|great|sounds good|感兴趣|很好)/.test(text)) classification = 'Positive Response';

    const intentMap: Record<string, string> = {
      'Price Inquiry': 'Customer wants pricing information',
      'Sample Request': 'Customer requests samples before committing',
      'Technical Inquiry': 'Customer needs technical validation',
      'Quotation Request': 'Customer is ready for formal quotation',
      Negotiation: 'Customer is negotiating terms',
      Rejection: 'Customer declined; re-evaluate approach',
      'Positive Response': 'High purchase intent, follow up promptly',
      'No Response': 'No clear signal yet',
    };

    const nextMap: Record<string, string> = {
      'Price Inquiry': 'Send quotation within 24h',
      'Sample Request': 'Prepare sample shipment plan',
      'Technical Inquiry': 'Share datasheets and certifications',
      'Quotation Request': 'Generate formal quotation',
      Negotiation: 'Prepare discount ladder',
      Rejection: 'Log reason and revisit in 90 days',
      'Positive Response': 'Schedule a call / send detailed proposal',
      'No Response': 'Follow up in 3-5 business days',
    };

    const analysis = {
      classification,
      intent: intentMap[classification],
      next_action: nextMap[classification],
    };

    return NextResponse.json({ analysis });
  } catch (e) {
    console.error('[reply-analysis] 失败:', e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Analysis failed' },
      { status: 500 },
    );
  }
}
