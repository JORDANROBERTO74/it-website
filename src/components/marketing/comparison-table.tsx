"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Check, X } from "lucide-react";

const comparisons = [
  {
    feature: "Approach",
    traditional: "Reactive",
    fractalgrid: "Predictive",
  },
  {
    feature: "Triage",
    traditional: "Manual Triage",
    fractalgrid: "AI Auto-Triage",
  },
  {
    feature: "Automation",
    traditional: "Static Rules",
    fractalgrid: "Self-Healing Agents",
  },
  {
    feature: "Prioritization",
    traditional: "First-Come-First-Served",
    fractalgrid: "RICE Scoring",
  },
  {
    feature: "ROI Tracking",
    traditional: "Manual Reports",
    fractalgrid: "Real-Time Analytics",
  },
];

export function ComparisonTable() {
  return (
    <section className="py-24">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto mb-16 max-w-3xl text-center"
        >
          <h2 className="mb-4 text-4xl font-bold tracking-tight text-white md:text-5xl">
            Traditional ITSM vs FractalGrid
          </h2>
        </motion.div>

        <Card className="border-white/10 bg-white/5 backdrop-blur-xl">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="px-6 py-4 text-left text-sm font-semibold text-white">
                      Feature
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-muted-foreground">
                      Traditional ITSM
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-cyan-400">
                      FractalGrid
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {comparisons.map((comparison, index) => (
                    <motion.tr
                      key={comparison.feature}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.1 }}
                      className="border-b border-white/5 hover:bg-white/5"
                    >
                      <td className="px-6 py-4 font-medium text-white">
                        {comparison.feature}
                      </td>
                      <td className="px-6 py-4 text-center text-muted-foreground">
                        <div className="flex items-center justify-center gap-2">
                          <X className="h-4 w-4 text-red-400" />
                          <span>{comparison.traditional}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center text-cyan-400">
                        <div className="flex items-center justify-center gap-2">
                          <Check className="h-4 w-4 text-emerald-400" />
                          <span>{comparison.fractalgrid}</span>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
