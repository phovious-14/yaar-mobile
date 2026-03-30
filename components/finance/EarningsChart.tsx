import React, { useMemo, useState } from 'react';
import { Dimensions, LayoutChangeEvent, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Rect, Text as SvgText } from 'react-native-svg';
import { ChartDataPoint } from '../../hooks/use-finance';

interface EarningsChartProps {
    data: ChartDataPoint[];
    period: 'week' | 'month' | 'year';
    onPeriodChange: (p: 'week' | 'month' | 'year') => void;
}

export function EarningsChart({ data, period, onPeriodChange }: EarningsChartProps) {
    const [layout, setLayout] = useState({ width: 0, height: 0 });
    const chartHeight = 220;

    const { maxValue, bars } = useMemo(() => {
        if (!data.length) return { maxValue: 0, bars: [] };

        const max = Math.max(...data.map(d => d.value)) || 1;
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

    const barWidth = 16;
    const spacing = (layout.width - (bars.length * barWidth)) / (bars.length + 1);

    return (
        <View style={{ marginBottom: 24, backgroundColor: '#fff', borderRadius: 24, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 16, elevation: 3 }}>
            {/* Filter Toggle */}
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', marginBottom: 20 }}>
                <View style={{ flexDirection: 'row', backgroundColor: '#F3F4F6', borderRadius: 16, padding: 4 }}>
                    {(['week', 'month'] as const).map((p) => (
                        <TouchableOpacity
                            key={p}
                            onPress={() => onPeriodChange(p)}
                            style={{
                                paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12,
                                backgroundColor: period === p ? '#fff' : 'transparent',
                                shadowColor: period === p ? '#000' : 'transparent',
                                shadowOffset: { width: 0, height: 2 },
                                shadowOpacity: 0.1,
                                shadowRadius: 4,
                                elevation: period === p ? 2 : 0
                            }}
                        >
                            <Text style={{
                                fontFamily: 'SpaceGrotesk-Bold',
                                color: period === p ? '#111' : '#6B7280',
                                fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5
                            }}>
                                {p === 'week' ? '7D' : '30D'}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {/* Chart Area */}
            <View
                onLayout={handleLayout}
                style={{ height: chartHeight + 40, alignItems: 'center', justifyContent: 'center' }}
            >
                {layout.width > 0 && data.length > 0 ? (
                    <Svg width={layout.width} height={chartHeight + 40}>
                        {/* Grid Lines */}
                        {[0, 0.25, 0.5, 0.75, 1].map((pos) => (
                            <Rect
                                key={pos}
                                x="0"
                                y={chartHeight * pos}
                                width={layout.width}
                                height="1"
                                fill="#F1F5F9"
                            />
                        ))}

                        {/* Bars with Rounding */}
                        {bars.map((item, index) => {
                            const barHeight = (item.value / maxValue) * chartHeight;
                            const x = spacing + index * (barWidth + spacing);
                            const y = chartHeight - barHeight;

                            return (
                                <React.Fragment key={index}>
                                    {/* Bar: Modern Rounded Pill */}
                                    <Rect
                                        x={x}
                                        y={y}
                                        rx={barWidth / 2}
                                        ry={barWidth / 2}
                                        width={barWidth}
                                        height={barHeight}
                                        fill={item.value > 0 ? "#FF5733" : "#F1F5F9"}
                                    />

                                    {/* Label (Day) */}
                                    <SvgText
                                        x={x + barWidth / 2}
                                        y={chartHeight + 24}
                                        fontSize="9"
                                        fill={item.value > 0 ? "#111" : "#94A3B8"}
                                        textAnchor="middle"
                                        fontFamily="SpaceGrotesk-Bold"
                                    >
                                        {item.label.toUpperCase()}
                                    </SvgText>

                                    {/* Value (Floating Badge) */}
                                    {item.value > 0 && barHeight > 30 && (
                                        <SvgText
                                            x={x + barWidth / 2}
                                            y={y - 10}
                                            fontSize="9"
                                            fill="#111"
                                            textAnchor="middle"
                                            fontFamily="Syne-Bold"
                                        >
                                            ₹{(item.value / 1000).toFixed(1)}k
                                        </SvgText>
                                    )}
                                </React.Fragment>
                            );
                        })}
                    </Svg>
                ) : (
                    <View style={{ alignItems: 'center' }}>
                        <Text style={{ color: '#94A3B8', fontFamily: 'SpaceGrotesk-Bold', fontSize: 12, letterSpacing: 1 }}>NO FINANCIAL DATA</Text>
                    </View>
                )}
            </View>
        </View>
    );
}
