"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { DollarSign, TrendingUp, Info, Sparkles } from "lucide-react";

export function RoiCalculator() {
  const [monthlyTickets, setMonthlyTickets] = useState([5000]);
  const [timePerTicket, setTimePerTicket] = useState([15]);
  const [agentCost, setAgentCost] = useState([50]);
  const [savings, setSavings] = useState(0);
  const [manualCost, setManualCost] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);

  const AUTOMATION_RATE = 0.45; // 45% automation rate

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setIsCalculating(true);
    const timer = setTimeout(() => {
      // Calculate manual cost per year
      const tickets = monthlyTickets[0];
      const time = timePerTicket[0];
      const cost = agentCost[0];
      
      const hoursPerYear = (tickets * (time / 60)) * 12;
      const totalCost = hoursPerYear * cost;
      const calculatedSavings = totalCost * AUTOMATION_RATE;

      setManualCost(totalCost);
      setSavings(calculatedSavings);
      setIsCalculating(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [monthlyTickets, timePerTicket, agentCost]);

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Prevent hydration mismatch by not rendering until mounted
  if (!mounted) {
    return (
      <Card className="border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 backdrop-blur-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <TrendingUp className="h-6 w-6 text-emerald-400" />
            ROI Calculator
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            See how much you can save with FractalGrid automation
          </p>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="flex items-center justify-center py-8">
            <div className="text-muted-foreground">Loading...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
    >
      <Card className="border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 backdrop-blur-xl shadow-2xl shadow-emerald-500/10 hover:shadow-emerald-500/20 transition-all duration-300">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            >
              <TrendingUp className="h-6 w-6 text-emerald-400" />
            </motion.div>
            ROI Calculator
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            See how much you can save with FractalGrid automation
          </p>
        </CardHeader>
        <CardContent className="space-y-8">
          {/* Monthly Tickets Slider */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-white flex items-center gap-2">
                Monthly Tickets
                <div className="group relative">
                  <Info className="h-3 w-3 text-muted-foreground cursor-help" />
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-48 p-2 bg-slate-900 border border-white/10 rounded text-xs text-muted-foreground z-10">
                    Total number of support tickets per month
                  </div>
                </div>
              </label>
              <motion.span
                key={monthlyTickets[0]}
                initial={{ scale: 1.2, color: "#34d399" }}
                animate={{ scale: 1, color: "#22d3ee" }}
                className="text-sm font-mono text-cyan-400 font-semibold"
              >
                {formatNumber(monthlyTickets[0])}
              </motion.span>
            </div>
            <Slider
              value={monthlyTickets}
              onValueChange={setMonthlyTickets}
              min={100}
              max={50000}
              step={100}
              className="w-full"
            />
          </motion.div>

          {/* Time per Ticket Slider */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-white flex items-center gap-2">
                Time per Ticket (minutes)
                <div className="group relative">
                  <Info className="h-3 w-3 text-muted-foreground cursor-help" />
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-48 p-2 bg-slate-900 border border-white/10 rounded text-xs text-muted-foreground z-10">
                    Average time to resolve each ticket
                  </div>
                </div>
              </label>
              <motion.span
                key={timePerTicket[0]}
                initial={{ scale: 1.2, color: "#34d399" }}
                animate={{ scale: 1, color: "#22d3ee" }}
                className="text-sm font-mono text-cyan-400 font-semibold"
              >
                {timePerTicket[0]} min
              </motion.span>
            </div>
            <Slider
              value={timePerTicket}
              onValueChange={setTimePerTicket}
              min={5}
              max={60}
              step={1}
              className="w-full"
            />
          </motion.div>

          {/* Agent Hourly Cost Slider */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-white flex items-center gap-2">
                Agent Hourly Cost ($)
                <div className="group relative">
                  <Info className="h-3 w-3 text-muted-foreground cursor-help" />
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-48 p-2 bg-slate-900 border border-white/10 rounded text-xs text-muted-foreground z-10">
                    Average hourly cost of support agents
                  </div>
                </div>
              </label>
              <motion.span
                key={agentCost[0]}
                initial={{ scale: 1.2, color: "#34d399" }}
                animate={{ scale: 1, color: "#22d3ee" }}
                className="text-sm font-mono text-cyan-400 font-semibold"
              >
                ${agentCost[0]}
              </motion.span>
            </div>
            <Slider
              value={agentCost}
              onValueChange={setAgentCost}
              min={10}
              max={100}
              step={5}
              className="w-full"
            />
          </motion.div>

          {/* Results */}
          <AnimatePresence mode="wait">
            {isCalculating ? (
              <motion.div
                key="calculating"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-6 backdrop-blur-sm"
              >
                <div className="flex items-center justify-center py-8">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  >
                    <Sparkles className="h-6 w-6 text-emerald-400" />
                  </motion.div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-6 backdrop-blur-sm"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      Annual Manual Cost
                    </span>
                    <motion.span
                      key={manualCost}
                      initial={{ scale: 1.1 }}
                      animate={{ scale: 1 }}
                      className="text-lg font-semibold text-white"
                    >
                      {formatCurrency(manualCost)}
                    </motion.span>
                  </div>
                  <div className="h-px bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent" />
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-emerald-400">
                        Projected Annual Savings
                      </span>
                      <motion.span
                        key={savings}
                        initial={{ scale: 1.3, y: -10 }}
                        animate={{ scale: 1, y: 0 }}
                        transition={{ type: "spring", stiffness: 200, damping: 15 }}
                        className="text-4xl font-bold text-emerald-400"
                      >
                        {formatCurrency(savings)}
                      </motion.span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Based on {AUTOMATION_RATE * 100}% automation rate
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* CTA Button */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Button
              size="lg"
              className="w-full bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 hover:from-emerald-400 hover:to-cyan-400 shadow-lg shadow-emerald-500/25 transition-all duration-300 font-semibold"
            >
              <DollarSign className="mr-2 h-4 w-4" />
              Claim these Savings
            </Button>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
