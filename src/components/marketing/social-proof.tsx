"use client";

import { motion } from "framer-motion";
import { Building2 } from "lucide-react";

const companies = [
  "Stripe",
  "Vercel",
  "Linear",
  "Raycast",
  "Notion",
  "Figma",
  "GitHub",
];

export function SocialProof() {
  return (
    <section className="border-y border-white/10 bg-slate-900/50 py-12">
      <div className="container mx-auto px-4">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mb-8 text-center text-sm uppercase tracking-wider text-muted-foreground flex items-center justify-center gap-2"
        >
          <Building2 className="h-4 w-4" />
          Trusted by engineering teams at
        </motion.p>
        <div className="relative flex overflow-hidden">
          <motion.div
            animate={{
              x: [0, -50 * 100],
            }}
            transition={{
              x: {
                repeat: Infinity,
                repeatType: "loop",
                duration: 20,
                ease: "linear",
              },
            }}
            className="flex items-center gap-12 whitespace-nowrap"
          >
            {[...companies, ...companies, ...companies].map((company, index) => (
              <motion.div
                key={`${company}-${index}`}
                whileHover={{ scale: 1.1, opacity: 1 }}
                className="flex-shrink-0 text-2xl font-semibold text-white/30 transition-all duration-300 hover:text-white cursor-default"
              >
                {company}
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
