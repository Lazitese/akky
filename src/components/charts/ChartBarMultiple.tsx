"use client"

import * as React from "react"
import { TrendingUp } from "lucide-react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"

export const description = "A multiple bar chart"

const chartData = [
  { month: "ጥር", desktop: 186, mobile: 80 },
  { month: "የካቲት", desktop: 305, mobile: 200 },
  { month: "መጋቢት", desktop: 237, mobile: 120 },
  { month: "ሚያዝያ", desktop: 173, mobile: 190 },
  { month: "ግንቦት", desktop: 209, mobile: 130 },
  { month: "ሰኔ", desktop: 264, mobile: 185 },
]

const chartConfig = {
  desktop: {
    label: "የክፍለ ከተማ ሰነዶች",
    color: "#1E3A8A",
  },
  mobile: {
    label: "የወረዳዎች ሰነዶች",
    color: "#0284C7",
  },
} satisfies ChartConfig

export function ChartBarMultiple({
  data = chartData,
  title = "የወርሃዊ ሰነዶች ንጽጽር",
  description = "ከጥር እስከ ሰኔ 2016 / 2017 ዓ.ም",
  config = chartConfig,
  footerTrend = "በዚህ ወር የሰነዶች ፍሰት በ 5.2% አድጓል",
  footerSubtitle = "ያለፉት 6 ወራት አጠቃላይ የሰነድ ዝውውር ማጠቃለያ",
}: {
  data?: any[]
  title?: string
  description?: string
  config?: ChartConfig
  footerTrend?: string
  footerSubtitle?: string
}) {
  const activeConfig = config || chartConfig

  return (
    <Card className="flex flex-col justify-between overflow-hidden">
      <CardHeader className="flex flex-col justify-between gap-3 border-b border-slate-100 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1">
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-600 shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 shrink-0 rounded-sm bg-[#1E3A8A]" />
            <span>ክፍለ ከተማ</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 shrink-0 rounded-sm bg-[#0284C7]" />
            <span>ወረዳዎች</span>
          </span>
        </div>
      </CardHeader>

      <CardContent className="px-3 pt-5 pb-2 sm:px-5">
        <ChartContainer config={activeConfig} className="aspect-auto h-[210px] w-full">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }} barGap={4}>
            <CartesianGrid vertical={false} stroke="#f1f5f9" />
            <XAxis
              dataKey="month"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tick={{ fontSize: 11, fill: "#64748b", fontWeight: 500 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={{ fontSize: 11, fill: "#94a3b8" }}
            />
            <ChartTooltip
              cursor={{ fill: "rgba(30, 58, 138, 0.05)" }}
              content={<ChartTooltipContent indicator="dashed" />}
            />
            <Bar
              dataKey="desktop"
              fill="var(--color-desktop, #1E3A8A)"
              radius={[5, 5, 0, 0]}
              maxBarSize={24}
              isAnimationActive={false}
            />
            <Bar
              dataKey="mobile"
              fill="var(--color-mobile, #0284C7)"
              radius={[5, 5, 0, 0]}
              maxBarSize={24}
              isAnimationActive={false}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>

      <CardFooter className="flex flex-col items-start gap-1.5 border-t border-slate-100 pt-3.5 text-xs">
        <div className="flex items-center gap-2 font-medium text-slate-900">
          <span className="inline-flex items-center gap-1 rounded-md border border-[#0284C7]/25 bg-[#0284C7]/[0.08] px-2 py-0.5 font-mono text-[11px] font-medium text-[#0284C7] tabular-nums">
            <TrendingUp className="size-3.5" strokeWidth={1.8} />
            +5.2%
          </span>
          <span>{footerTrend}</span>
        </div>
        <div className="text-[11px] text-slate-500">
          {footerSubtitle}
        </div>
      </CardFooter>
    </Card>
  )
}
