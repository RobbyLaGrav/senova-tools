var e=`// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Senova Systems LLC and contributors
"use client"
import * as React from "react"
import { DonutChart, type DonutChartProps, type DonutDatum } from "@/components/ui/donut-chart"

export type PieDatum = DonutDatum

export interface PieChartProps extends Omit<DonutChartProps, "variant" | "thickness" | "centerLabel" | "centerValue"> {}

/**
 * Pie chart with outside labels and leader lines, hover-to-lift slices and a tooltip. Built on DonutChart internals.
 * Keep to 2-5 slices; use DonutChart when you want a centre total, BarList for many categories.
 */
export function PieChart({ showLabels = true, showLegend = false, label = "Pie chart", height = 240, ...props }: PieChartProps) {
  return <DonutChart variant="pie" showLabels={showLabels} showLegend={showLegend} label={label} height={height} legendPosition="bottom" {...props} />
}
`;export{e as default};