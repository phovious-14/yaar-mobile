import React, { useMemo, useState } from 'react';
import { Dimensions, LayoutChangeEvent, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Defs, Rect, Stop, LinearGradient as SvgLinearGradient, Text as SvgText } from 'react-native-svg';
import { ChartDataPoint } from '../../hooks/use-finance';

interface EarningsChartProps {
    data: ChartDataPoint[];
    period: 'week' | 'month' | 'year';
    onPeriodChange: (p: 'week' | 'month' | 'year') => void;
}

export function EarningsChart({ data, period, onPeriodChange }: EarningsChartProps) {
    const [layout, setLayout] = useState({ width: 0, height: 0 });
    const screenWidth = Dimensions.get('window').width;
    const chartHeight = 220;

    const { maxValue, bars } = useMemo(() => {
        if (!data.length) return { maxValue: 0, bars: [] };

        const max = Math.max(...data.map(d => d.value)) || 1;
        // Add 20% buffer to max for better visual
        const paddedMax = max * 1.2;

        return {
            maxValue: paddedMax,
            bars: data
        };
    }, [data]);

    const handleLayout = (event: LayoutChangeEvent) => {
        const { width, height } = event.nativeEvent.layout;
        setLayout({ width, height });
    };

    const barWidth = 12;
    const spacing = (layout.width - (bars.length * barWidth)) / (bars.length + 1);

    return (
        <View style={{ marginBottom: 24 }}>
            {/* Header / Filter */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 18 }}>Earnings Trend</Text>
                <View style={{ flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 4 }}>
                    {(['week', 'month'] as const).map((p) => (
                        <TouchableOpacity
                            key={p}
                            onPress={() => onPeriodChange(p)}
                            style={{
                                paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8,
                                backgroundColor: period === p ? 'rgba(34,197,94,0.1)' : 'transparent',
                            }}
                        >
                            <Text style={{
                                fontFamily: 'SpaceGrotesk-Bold',
                                color: period === p ? '#22c55e' : '#bbb',
                                fontSize: 10, textTransform: 'uppercase'
                            }}>
                                {p === 'week' ? '7 Days' : '30 Days'}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {/* Chart Area */}
            <View
                onLayout={handleLayout}
                style={{ height: chartHeight, alignItems: 'center', justifyContent: 'center' }}
            >
                {layout.width > 0 && data.length > 0 ? (
                    <Svg width={layout.width} height={chartHeight}>
                        <Defs>
                            <SvgLinearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                                <Stop offset="0" stopColor="#22c55e" stopOpacity="0.8" />
                                <Stop offset="1" stopColor="#22c55e" stopOpacity="0.1" />
                            </SvgLinearGradient>
                        </Defs>

                        {/* Grid Lines (Optional - adding 3 lines) */}
                        {[0.25, 0.5, 0.75].map((pos) => (
                            <Rect
                                key={pos}
                                x="0"
                                y={chartHeight * pos}
                                width={layout.width}
                                height="1"
                                fill="rgba(255,255,255,0.05)"
                            />
                        ))}

                        {/* Bars */}
                        {bars.map((item, index) => {
                            const barHeight = (item.value / maxValue) * chartHeight;
                            const x = spacing + index * (barWidth + spacing);
                            const y = chartHeight - barHeight;

                            return (
                                <React.Fragment key={index}>
                                    {/* Bar */}
                                    <Rect
                                        x={x}
                                        y={y}
                                        width={barWidth}
                                        height={barHeight}
                                        rx={barWidth / 2}
                                        fill="url(#barGradient)"
                                    />

                                    {/* Label (Day) */}
                                    <SvgText
                                        x={x + barWidth / 2}
                                        y={chartHeight + 20}
                                        fontSize="10"
                                        fill="#bbb"
                                        textAnchor="middle"
                                        fontFamily="SpaceGrotesk-Regular"
                                    >
                                        {item.label}
                                    </SvgText>

                                    {/* Value (only if > 0) */}
                                    {item.value > 0 && (
                                        <SvgText
                                            x={x + barWidth / 2}
                                            y={y - 8}
                                            fontSize="9"
                                            fill="#fff"
                                            textAnchor="middle"
                                            fontFamily="SpaceGrotesk-Bold"
                                        >
                                            {item.value >= 1000 ? `${(item.value / 1000).toFixed(1)}k` : item.value}
                                        </SvgText>
                                    )}
                                </React.Fragment>
                            );
                        })}
                    </Svg>
                ) : (
                    <Text style={{ color: '#444', fontFamily: 'Outfit-Regular' }}>No data to display</Text>
                )}
            </View>
        </View>
    );
}
