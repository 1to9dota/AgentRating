import type { Metadata } from "next";
import { T } from "@/components/T";

export const metadata: Metadata = {
  title: "About",
  description: "How AgentRating rates MCP plugins — our methodology, data sources, and scoring system.",
};

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <h1 className="text-4xl font-bold mb-8">
        <T k="about.title" />
      </h1>

      {/* What is AgentRating */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold mb-4">
          <T k="about.whatIs" />
        </h2>
        <p className="text-lg leading-relaxed text-gray-700 dark:text-gray-300">
          <T k="about.whatIsDesc" />
        </p>
      </section>

      {/* Rating Methodology */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold mb-4">
          <T k="about.methodology" />
        </h2>
        <p className="text-gray-700 dark:text-gray-300 mb-6">
          <T k="about.methodologyDesc" />
        </p>

        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-medium mb-2 flex items-center">
              <span className="inline-block w-16 text-blue-600 dark:text-blue-400 font-semibold">
                <T k="about.dim.popularityPct" />
              </span>
              <span>
                <T k="about.dim.popularity" />
              </span>
            </h3>
            <p className="ml-16 text-gray-600 dark:text-gray-400">
              <T k="about.dim.popularityDesc" />
            </p>
          </div>

          <div>
            <h3 className="text-xl font-medium mb-2 flex items-center">
              <span className="inline-block w-16 text-green-600 dark:text-green-400 font-semibold">
                <T k="about.dim.maintenancePct" />
              </span>
              <span>
                <T k="about.dim.maintenance" />
              </span>
            </h3>
            <p className="ml-16 text-gray-600 dark:text-gray-400">
              <T k="about.dim.maintenanceDesc" />
            </p>
          </div>

          <div>
            <h3 className="text-xl font-medium mb-2 flex items-center">
              <span className="inline-block w-16 text-purple-600 dark:text-purple-400 font-semibold">
                <T k="about.dim.communityPct" />
              </span>
              <span>
                <T k="about.dim.community" />
              </span>
            </h3>
            <p className="ml-16 text-gray-600 dark:text-gray-400">
              <T k="about.dim.communityDesc" />
            </p>
          </div>

          <div>
            <h3 className="text-xl font-medium mb-2 flex items-center">
              <span className="inline-block w-16 text-orange-600 dark:text-orange-400 font-semibold">
                <T k="about.dim.documentationPct" />
              </span>
              <span>
                <T k="about.dim.documentation" />
              </span>
            </h3>
            <p className="ml-16 text-gray-600 dark:text-gray-400">
              <T k="about.dim.documentationDesc" />
            </p>
          </div>

          <div>
            <h3 className="text-xl font-medium mb-2 flex items-center">
              <span className="inline-block w-16 text-red-600 dark:text-red-400 font-semibold">
                <T k="about.dim.codeQualityPct" />
              </span>
              <span>
                <T k="about.dim.codeQuality" />
              </span>
            </h3>
            <p className="ml-16 text-gray-600 dark:text-gray-400">
              <T k="about.dim.codeQualityDesc" />
            </p>
          </div>
        </div>
      </section>

      {/* How Scores Work */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold mb-4">
          <T k="about.howScores" />
        </h2>
        <p className="text-gray-700 dark:text-gray-300 mb-4">
          <T k="about.howScoresDesc" />
        </p>
        <ul className="space-y-2 ml-6">
          <li className="flex items-center">
            <span className="inline-block w-20 h-6 bg-green-500 rounded mr-4"></span>
            <span className="text-gray-700 dark:text-gray-300">
              <T k="about.scoreExcellent" />
            </span>
          </li>
          <li className="flex items-center">
            <span className="inline-block w-20 h-6 bg-yellow-500 rounded mr-4"></span>
            <span className="text-gray-700 dark:text-gray-300">
              <T k="about.scoreGood" />
            </span>
          </li>
          <li className="flex items-center">
            <span className="inline-block w-20 h-6 bg-red-500 rounded mr-4"></span>
            <span className="text-gray-700 dark:text-gray-300">
              <T k="about.scoreCaution" />
            </span>
          </li>
        </ul>
      </section>

      {/* Data Sources */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold mb-4">
          <T k="about.dataSources" />
        </h2>
        <p className="text-gray-700 dark:text-gray-300 mb-4">
          <T k="about.dataSourcesDesc" />
        </p>
        <ul className="list-disc list-inside space-y-2 ml-4 text-gray-700 dark:text-gray-300">
          <li>
            <T k="about.ds.github" />
          </li>
          <li>
            <T k="about.ds.ai" />
          </li>
          <li>
            <T k="about.ds.code" />
          </li>
        </ul>
        <p className="text-gray-600 dark:text-gray-400 mt-4 italic">
          <T k="about.dataNote" />
        </p>
      </section>

      {/* Open Source */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold mb-4">
          <T k="about.openSource" />
        </h2>
        <p className="text-gray-700 dark:text-gray-300 mb-4">
          <T k="about.openSourceDesc" />
        </p>
        <a
          href="#"
          className="inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
        >
          <T k="about.viewGithub" />
        </a>
        <p className="text-gray-600 dark:text-gray-400 mt-4">
          <T k="about.contribute" />
        </p>
      </section>
    </div>
  );
}
