"use client"

import * as React from "react"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export const description = "An interactive area chart"

const chartData = [
  { date: "2024-04-02", desktop: 148, mobile: 112 },
  { date: "2024-04-07", desktop: 176, mobile: 138 },
  { date: "2024-04-12", desktop: 192, mobile: 154 },
  { date: "2024-04-17", desktop: 234, mobile: 186 },
  { date: "2024-04-22", desktop: 215, mobile: 168 },
  { date: "2024-04-27", desktop: 258, mobile: 212 },
  { date: "2024-05-02", desktop: 244, mobile: 198 },
  { date: "2024-05-07", desktop: 296, mobile: 246 },
  { date: "2024-05-12", desktop: 272, mobile: 224 },
  { date: "2024-05-17", desktop: 318, mobile: 268 },
  { date: "2024-05-22", desktop: 288, mobile: 242 },
  { date: "2024-05-27", desktop: 336, mobile: 286 },
  { date: "2024-06-01", desktop: 322, mobile: 274 },
  { date: "2024-06-06", desktop: 358, mobile: 304 },
  { date: "2024-06-11", desktop: 342, mobile: 292 },
  { date: "2024-06-16", desktop: 386, mobile: 328 },
  { date: "2024-06-21", desktop: 368, mobile: 314 },
  { date: "2024-06-26", desktop: 412, mobile: 348 },
  { date: "2024-06-30", desktop: 438, mobile: 372 },
]

const chartConfig = {
  documents: {
    label: "ጠቅላላ ሰነዶች",
  },
  desktop: {
    label: "የክፍለ ከተማ ሰነዶች",
    color: "#1E3A8A",
  },
  mobile: {
    label: "የወረዳዎች ሰነዶች",
    color: "#0284C7",
  },
} satisfies ChartConfig

export function ChartAreaInteractive({
  title = "የሰነድ ፍሰት በጊዜ ሂደት",
  description = "ያለፉት 3 ወራት የማዕከልና የወረዳዎች ሰነዶች የገቢ ንጽጽር",
  data = chartData,
  config = chartConfig,
}: {
  title?: string
  description?: string
  data?: any[]
  config?: ChartConfig
} = {}) {
  const [timeRange, setTimeRange] = React.useState("90d")
  const activeConfig = config || chartConfig

  const filteredData = (data || chartData).filter((item) => {
    const date = new Date(item.date)
    const referenceDate = new Date("2024-06-30")
    let daysToSubtract = 90
    if (timeRange === "30d") {
      daysToSubtract = 30
    } else if (timeRange === "7d") {
      daysToSubtract = 14
    }
    const startDate = new Date(referenceDate)
    startDate.setDate(startDate.getDate() - daysToSubtract)
    return date >= startDate
  })

  return (
    <Card className="flex flex-col justify-between overflow-hidden">
      <CardHeader className="flex flex-col justify-between gap-3 border-b border-slate-100 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1">
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-3 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 shrink-0 rounded-sm bg-[#1E3A8A]" />
              <span>ክፍለ ከተማ</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 shrink-0 rounded-sm bg-[#0284C7]" />
              <span>ወረዳዎች</span>
            </span>
          </div>

          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger
              className="h-9 w-[150px] rounded-lg border-slate-200 bg-white text-xs font-medium text-slate-700"
              aria-label="የጊዜ ክልል ይምረጡ"
            >
              <SelectValue placeholder="ያለፉት 3 ወራት" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="90d" className="rounded-lg text-xs">
                ያለፉት 3 ወራት
              </SelectItem>
              <SelectItem value="30d" className="rounded-lg text-xs">
                ያለፉት 30 ቀናት
              </SelectItem>
              <SelectItem value="7d" className="rounded-lg text-xs">
                ያለፉት 14 ቀናት
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>

      <CardContent className="px-3 pt-5 pb-4 sm:px-5">
        <ChartContainer
          config={activeConfig}
          className="aspect-auto h-[230px] w-full"
        >
          <AreaChart data={filteredData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#f1f5f9" />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={28}
              tick={{ fontSize: 11, fill: "#64748b" }}
              tickFormatter={(value) => {
                const date = new Date(value)
                return date.toLocaleDateString("am-ET", {
                  month: "short",
                  day: "numeric",
                })
              }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={{ fontSize: 11, fill: "#94a3b8" }}
            />
            <ChartTooltip
              cursor={{ stroke: "#cbd5e1", strokeDasharray: "3 3" }}
              content={
                <ChartTooltipContent
                  labelFormatter={(value) => {
                    return new Date(value).toLocaleDateString("am-ET", {
                      month: "long",
                      day: "numeric",
                    })
                  }}
                  indicator="line"
                />
              }
            />
            <Area
              dataKey="mobile"
              name="የወረዳዎች ሰነዶች"
              type="monotone"
              fill="#0284C7"
              fillOpacity={0.14}
              stroke="#0284C7"
              strokeWidth={2}
              isAnimationActive={false}
            />
            <Area
              dataKey="desktop"
              name="የክፍለ ከተማ ሰነዶች"
              type="monotone"
              fill="#1E3A8A"
              fillOpacity={0.14}
              stroke="#1E3A8A"
              strokeWidth={2}
              isAnimationActive={false}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
