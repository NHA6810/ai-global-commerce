import { LLMClient, SearchClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';

/**
 * AI 公共能力模块（服务端专用）。
 * 封装 LLM 文本/JSON 生成与联网搜索，供各业务 API 复用。
 * 模型由运行时模型列表实时选择（coze-coding-ai llm list-models）。
 */

const MODEL_ID = 'doubao-seed-2-1-turbo-260628';

function llmClient(headers: Headers): LLMClient {
  return new LLMClient(new Config(), HeaderUtils.extractForwardHeaders(headers));
}

function searchClient(headers: Headers): SearchClient {
  return new SearchClient(new Config(), HeaderUtils.extractForwardHeaders(headers));
}

/** 从 LLM 输出中提取 JSON（兼容 ```json 代码块） */
export function extractJson(text: string): unknown {
  const t = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  return JSON.parse(t);
}

/** 生成纯文本（如邮件正文、营销文案） */
export async function aiText(
  headers: Headers,
  system: string,
  user: string,
  temperature = 0.7,
): Promise<string> {
  const client = llmClient(headers);
  const resp = await client.invoke(
    [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    { model: MODEL_ID, temperature },
  );
  return resp.content.trim();
}

/** 生成并解析 JSON 结构（如分析报告、结构化结果） */
export async function aiJson<T>(
  headers: Headers,
  system: string,
  user: string,
  temperature = 0.4,
): Promise<T> {
  const text = await aiText(headers, system, user, temperature);
  return extractJson(text) as T;
}

/** 联网搜索（返回搜索结果与 AI 摘要） */
export async function aiSearch(headers: Headers, query: string, count = 5) {
  const client = searchClient(headers);
  return client.webSearch(query, count, true);
}
