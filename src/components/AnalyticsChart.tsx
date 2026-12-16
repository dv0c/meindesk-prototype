"use client"

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { useAnalyticsQuery } from "@/hooks/useAnalyticsQuery"
import { useAnalyticsFilters } from "@/components/analytics/AnalyticsFilterProvider"
import AnalyticsWorldMap from "@/components/analytics/AnalyticsWorldMap"
import { Bar, BarChart, CartesianGrid, Cell, LabelList, Pie, PieChart, ResponsiveContainer, XAxis, YAxis } from "recharts"
import { AnalyticsAreaChart } from "./AnalyticsAreaChart"

export function AnalyticsCharts({ siteId }: { siteId: string }) {
    const { filters, setFilters } = useAnalyticsFilters()
    const { data, loading, error } = useAnalyticsQuery(siteId, filters)

    if (loading && !data) return (
        <div className="grid gap-6 lg:grid-cols-2">
            {/* Area chart skeleton - full width */}
            <Card className="lg:col-span-2">
                <CardHeader className="border-b">
                    <div className="h-5 w-32 bg-muted animate-pulse rounded" />
                    <div className="h-4 w-48 bg-muted animate-pulse rounded mt-2" />
                </CardHeader>
                <CardContent className="pt-6">
                    <div className="h-[200px] flex items-end gap-2 px-4">
                        {Array.from({ length: 12 }).map((_, i) => (
                            <div
                                key={i}
                                className="flex-1 bg-muted animate-pulse rounded-t"
                                style={{ height: `${30 + Math.random() * 70}%` }}
                            />
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Chart card skeletons */}
            {Array.from({ length: 4 }).map((_, idx) => (
                <Card key={idx}>
                    <CardHeader className="border-b">
                        <div className="h-5 w-28 bg-muted animate-pulse rounded" />
                        <div className="h-4 w-40 bg-muted animate-pulse rounded mt-2" />
                    </CardHeader>
                    <CardContent className="pt-6">
                        <div className="h-[180px] flex items-center justify-center">
                            {/* Pie/chart placeholder */}
                            <div className="w-32 h-32 bg-muted animate-pulse rounded-full" />
                        </div>
                    </CardContent>
                    <CardFooter className="flex-col items-start gap-2">
                        <div className="h-4 w-36 bg-muted animate-pulse rounded" />
                        <div className="h-3 w-48 bg-muted animate-pulse rounded" />
                    </CardFooter>
                </Card>
            ))}
        </div>
    )

    if (error) return <p className="text-destructive">Error: {error}</p>
    if (!data) return <p className="text-muted-foreground">No analytics data available.</p>

    const { viewsOverTime, topPages, trafficSources, regions, devices } = data

    // Dynamic color palette
    const colors = [
        "var(--chart-1)",
        "var(--chart-2)",
        "var(--chart-3)",
        "var(--chart-4)",
        "var(--chart-5)",
    ]

    const trafficConfig: Record<string, { label: string; color: string }> =
        trafficSources?.reduce((acc, src, i) => {
            const key =
                (typeof src.source === "string"
                    ? src.source.toLowerCase().replace(/\s+/g, "_")
                    : `source_${i}`)
            acc[key] = { label: src.source ?? key, color: colors[i % colors.length] }
            return acc
        }, {} as Record<string, { label: string; color: string }>) ?? {}


    const chartConfig: ChartConfig = {
        visitors: { label: "Views" },
    }

    return (
        <div className="grid gap-6 lg:grid-cols-2">

            {/* Views Over Time */}
            <div className="lg:col-span-2">
                <AnalyticsAreaChart data={viewsOverTime} />
            </div>

            {/* Top Pages - Dynamic Bar Colors */}
            <Card>
                <CardHeader className="border-b">
                    <CardTitle>Top Pages</CardTitle>
                    <CardDescription>Most visited pages on your site</CardDescription>
                </CardHeader>
                <CardContent className="border-b">
                    <ChartContainer config={chartConfig}>
                        <BarChart
                            accessibilityLayer
                            data={topPages.map((p) => ({ browser: p.page, visitors: p.views }))}
                            layout="vertical"
                            margin={{ left: 0 }}
                        >
                            <YAxis
                                dataKey="browser"
                                type="category"
                                tickLine={false}
                                tickMargin={10}
                                axisLine={false}
                            />
                            <XAxis dataKey="visitors" type="number" hide />
                            <ChartTooltip
                                cursor={false}
                                content={<ChartTooltipContent hideLabel />}
                            />
                            <Bar dataKey="visitors" layout="vertical" radius={5}>
                                {topPages.map((_, index) => (
                                    <Cell
                                        key={`cell-${index}`}
                                        fill={colors[index % colors.length]}
                                    />
                                ))}
                            </Bar>
                        </BarChart>
                    </ChartContainer>
                </CardContent>
                <CardFooter className="text-sm text-muted-foreground">
                    Top pages by view count in the selected period
                </CardFooter>
            </Card>

            <Card className="lg:col-span-2">
                <CardHeader className="border-b">
                    <CardTitle>Visitors by country</CardTitle>
                    <CardDescription>
                        World map heat — click a country to filter analytics
                    </CardDescription>
                </CardHeader>
                <CardContent className="border-b pt-6">
                    <AnalyticsWorldMap
                        countries={data.countries ?? []}
                        selectedCountry={filters.country}
                        onSelectCountry={(iso) =>
                            setFilters((prev) => ({
                                ...prev,
                                country: iso ?? undefined,
                            }))
                        }
                    />
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="border-b">
                    <CardTitle>Top Locations</CardTitle>
                    <CardDescription>Most visitors by region</CardDescription>
                </CardHeader>
                <CardContent className="border-b">
                    <ChartContainer config={chartConfig}>
                        <BarChart
                            accessibilityLayer
                            data={data.regions.map((p) => ({ month: p.region || "Unknown", desktop: p.count }))}
                            layout="vertical"
                            margin={{
                                right: 16,
                            }}
                        >
                            <CartesianGrid horizontal={false} />
                            <YAxis
                                dataKey="month"
                                type="category"
                                tickLine={false}
                                tickMargin={10}
                                axisLine={false}
                                tickFormatter={(value) => value.slice(0, 3)}
                                hide
                            />
                            <XAxis dataKey="desktop" type="number" hide />
                            <ChartTooltip
                                cursor={false}
                                content={<ChartTooltipContent indicator="line" />}
                            />
                            <Bar
                                dataKey="desktop"
                                layout="vertical"
                                fill="var(--color-chart-1)"
                                radius={4}
                            >
                                <LabelList
                                    dataKey="month"
                                    position="inside"
                                    offset={16}
                                    className="fill-(--color-label)"
                                    fontSize={13}
                                />
                                <LabelList
                                    dataKey="desktop"
                                    position="right"
                                    offset={8}
                                    className="fill-foreground"
                                    fontSize={12}
                                />
                            </Bar>
                        </BarChart>
                    </ChartContainer>
                </CardContent>
                <CardFooter className="text-sm text-muted-foreground">
                    Visitor counts by geographic region
                </CardFooter>
            </Card>

            {/* Traffic Sources Chart */}
            <Card>
                <CardHeader>
                    <CardTitle>Traffic Sources</CardTitle>
                    <CardDescription>Where your visitors come from</CardDescription>
                </CardHeader>
                <CardContent>
                    <ChartContainer
                        config={trafficConfig}
                        className="h-[400px] w-full"
                    >
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={trafficSources}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ source, percent }) => `${source} ${(percent * 100).toFixed(0)}%`}
                                    outerRadius={120}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {trafficSources.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                                    ))}
                                </Pie>
                                <ChartTooltip content={<ChartTooltipContent />} />
                            </PieChart>
                        </ResponsiveContainer>
                    </ChartContainer>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Device Types</CardTitle>
                    <CardDescription>Visitors by device</CardDescription>
                </CardHeader>
                <CardContent>
                    <ChartContainer
                        className="h-[400px] w-full"
                        config={{ visitors: { label: "Visitors" } }} // <-- add this
                    >
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={data.devices}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ device, percent }) => `${device} ${(percent * 100).toFixed(0)}%`}
                                    outerRadius={120}
                                    fill="#ffc658"
                                    dataKey="count"
                                >
                                    {data.devices.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                                    ))}
                                </Pie>
                                <ChartTooltip content={<ChartTooltipContent />} />
                            </PieChart>
                        </ResponsiveContainer>
                    </ChartContainer>
                </CardContent>
            </Card>
        </div>
    )
}
