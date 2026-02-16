import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description: "How AgentRating rates MCP plugins — our methodology, data sources, and scoring system.",
};

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <h1 className="text-4xl font-bold mb-8">关于 AgentRating</h1>

      {/* What is AgentRating */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold mb-4">什么是 AgentRating</h2>
        <p className="text-lg leading-relaxed text-gray-700 dark:text-gray-300">
          AgentRating 是一个数据驱动的 MCP 插件评级平台。我们通过分析 GitHub 指标、社区活跃度、文档质量等多个维度，为每个 MCP 插件生成客观的综合评分，帮助开发者快速找到高质量的工具。
        </p>
      </section>

      {/* Rating Methodology */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold mb-4">评分方法</h2>
        <p className="text-gray-700 dark:text-gray-300 mb-6">
          我们从 5 个维度评估 MCP 插件，每个维度有不同的权重：
        </p>

        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-medium mb-2 flex items-center">
              <span className="inline-block w-16 text-blue-600 dark:text-blue-400 font-semibold">20%</span>
              <span>流行度 (Popularity)</span>
            </h3>
            <p className="ml-16 text-gray-600 dark:text-gray-400">
              基于 GitHub stars 和 forks 数量。反映社区对项目的认可度和使用广度。
            </p>
          </div>

          <div>
            <h3 className="text-xl font-medium mb-2 flex items-center">
              <span className="inline-block w-16 text-green-600 dark:text-green-400 font-semibold">25%</span>
              <span>维护性 (Maintenance)</span>
            </h3>
            <p className="ml-16 text-gray-600 dark:text-gray-400">
              项目更新的频率和时效性。活跃维护的项目更可靠，能及时修复问题和适配新特性。
            </p>
          </div>

          <div>
            <h3 className="text-xl font-medium mb-2 flex items-center">
              <span className="inline-block w-16 text-purple-600 dark:text-purple-400 font-semibold">20%</span>
              <span>社区活跃度 (Community)</span>
            </h3>
            <p className="ml-16 text-gray-600 dark:text-gray-400">
              Issue 响应速度和贡献者多样性。活跃的社区意味着更好的支持和持续改进。
            </p>
          </div>

          <div>
            <h3 className="text-xl font-medium mb-2 flex items-center">
              <span className="inline-block w-16 text-orange-600 dark:text-orange-400 font-semibold">20%</span>
              <span>文档质量 (Documentation)</span>
            </h3>
            <p className="ml-16 text-gray-600 dark:text-gray-400">
              README 完整度、示例代码、安装说明的清晰程度。好文档能大幅降低上手门槛。
            </p>
          </div>

          <div>
            <h3 className="text-xl font-medium mb-2 flex items-center">
              <span className="inline-block w-16 text-red-600 dark:text-red-400 font-semibold">15%</span>
              <span>代码质量 (Code Quality)</span>
            </h3>
            <p className="ml-16 text-gray-600 dark:text-gray-400">
              TypeScript 使用率、测试覆盖率、依赖管理规范。高质量代码更稳定、更易维护。
            </p>
          </div>
        </div>
      </section>

      {/* How Scores Work */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold mb-4">评分机制</h2>
        <p className="text-gray-700 dark:text-gray-300 mb-4">
          综合评分是上述 5 个维度的加权平均值，范围为 0-10 分。我们使用颜色编码快速识别质量：
        </p>
        <ul className="space-y-2 ml-6">
          <li className="flex items-center">
            <span className="inline-block w-20 h-6 bg-green-500 rounded mr-4"></span>
            <span className="text-gray-700 dark:text-gray-300">
              <strong>8.0-10.0</strong> — 优秀，值得信赖
            </span>
          </li>
          <li className="flex items-center">
            <span className="inline-block w-20 h-6 bg-yellow-500 rounded mr-4"></span>
            <span className="text-gray-700 dark:text-gray-300">
              <strong>6.0-7.9</strong> — 良好，可以考虑
            </span>
          </li>
          <li className="flex items-center">
            <span className="inline-block w-20 h-6 bg-red-500 rounded mr-4"></span>
            <span className="text-gray-700 dark:text-gray-300">
              <strong>0.0-5.9</strong> — 需谨慎，可能存在问题
            </span>
          </li>
        </ul>
      </section>

      {/* Data Sources */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold mb-4">数据来源</h2>
        <p className="text-gray-700 dark:text-gray-300 mb-4">
          我们的评分基于以下数据源：
        </p>
        <ul className="list-disc list-inside space-y-2 ml-4 text-gray-700 dark:text-gray-300">
          <li>
            <strong>GitHub API</strong> — 获取 stars、forks、commits、issues、contributors 等量化指标
          </li>
          <li>
            <strong>Claude AI</strong> — 使用 AI 分析 README 文档质量、示例完整度、安装说明清晰度
          </li>
          <li>
            <strong>代码仓库分析</strong> — 检测 TypeScript 使用率、测试文件、依赖管理配置
          </li>
        </ul>
        <p className="text-gray-600 dark:text-gray-400 mt-4 italic">
          数据每周更新一次，确保评分反映项目的最新状态。
        </p>
      </section>

      {/* Open Source */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold mb-4">开源项目</h2>
        <p className="text-gray-700 dark:text-gray-300 mb-4">
          AgentRating 本身也是开源的。我们相信透明的评分算法能建立更多信任。
        </p>
        <a
          href="#"
          className="inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
        >
          查看 GitHub 仓库
        </a>
        <p className="text-gray-600 dark:text-gray-400 mt-4">
          欢迎提交 Issue 和 PR，帮助我们改进评分算法和用户体验。
        </p>
      </section>
    </div>
  );
}
