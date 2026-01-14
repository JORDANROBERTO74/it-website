"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, Zap } from "lucide-react";

const tickets = [
  { name: "Server Restart", rice: 98, impact: "High" },
  { name: "Password Reset", rice: 85, impact: "High" },
  { name: "Email Configuration", rice: 72, impact: "Medium" },
  { name: "Change Font Size", rice: 12, impact: "Low" },
  { name: "Update Profile Picture", rice: 8, impact: "Low" },
];

export function RiceMethodology() {
  return (
    <section id="methodology" className="py-24">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto mb-16 max-w-3xl text-center"
        >
          <h2 className="mb-4 text-4xl font-bold tracking-tight text-white md:text-5xl">
            Prioritize with Science
          </h2>
          <p className="text-xl text-muted-foreground">
            Our AI analyzes reach, impact, and effort to tell you exactly what to
            automate first.
          </p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-2"
          >
            <Card className="h-full border-cyan-500/20 bg-gradient-to-br from-cyan-500/10 to-slate-900/50 hover:border-cyan-500/40 transition-all duration-300">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <motion.div
                    animate={{ rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                  >
                    <TrendingUp className="h-5 w-5 text-cyan-400" />
                  </motion.div>
                  RICE Score Dashboard
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {tickets.map((ticket, index) => (
                  <motion.div
                    key={ticket.name}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ x: 4 }}
                    className="space-y-2 p-3 rounded-lg hover:bg-white/5 transition-colors cursor-default group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-white group-hover:text-cyan-400 transition-colors">
                        {ticket.name}
                      </span>
                      <motion.span
                        whileHover={{ scale: 1.1 }}
                        className="text-sm font-mono text-cyan-400 font-semibold"
                      >
                        RICE: {ticket.rice}
                      </motion.span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-white/10 relative">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${ticket.rice}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: index * 0.1 }}
                        className={`h-full ${
                          ticket.rice > 70
                            ? "bg-gradient-to-r from-cyan-400 to-emerald-400"
                            : ticket.rice > 40
                            ? "bg-cyan-400/50"
                            : "bg-white/20"
                        }`}
                      />
                      <motion.div
                        className="absolute inset-0 bg-white/20"
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: index * 0.1 + 0.2 }}
                        style={{ transformOrigin: "left" }}
                      />
                    </div>
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Card className="h-full border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 to-slate-900/50 hover:border-emerald-500/40 transition-all duration-300">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity, repeatDelay: 2 }}
                  >
                    <Zap className="h-5 w-5 text-emerald-400" />
                  </motion.div>
                  Why RICE?
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { title: "Reach", desc: "How many users are affected?" },
                  { title: "Impact", desc: "How much does it matter?" },
                  { title: "Confidence", desc: "How sure are we?" },
                  { title: "Effort", desc: "How hard is it to automate?" },
                ].map((item, index) => (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ x: 4 }}
                    className="space-y-2 p-3 rounded-lg hover:bg-white/5 transition-colors cursor-default"
                  >
                    <h4 className="font-semibold text-white group-hover:text-emerald-400 transition-colors">
                      {item.title}
                    </h4>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
