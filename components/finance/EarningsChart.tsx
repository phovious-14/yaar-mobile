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
        <View style={{ marginBottom: 24 }}>
            {/* Filter */}
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', marginBottom: 20 }}>
                <View style={{ flexDirection: 'row', backgroundColor: '#fff', borderRadius: 0, padding: 2, borderWidth: 1, borderColor: '#000' }}>
                    {(['week', 'month'] as const).map((p) => (
                        <TouchableOpacity
                            key={p}
                            onPress={() => onPeriodChange(p)}
                            style={{
                                paddingHorizontal: 12, paddingVertical: 6, borderRadius: 0,
                                backgroundColor: period === p ? '#000' : 'transparent',
                            }}
                        >
                            <Text style={{
                                fontFamily: 'SpaceGrotesk-Bold',
                                color: period === p ? '#fff' : '#000',
                                fontSize: 9, textTransform: 'uppercase', letterSpacing: 1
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
                style={{ height: chartHeight + 40, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff', borderWidth: 1, borderColor: '#000', padding: 10 }}
            >
                {layout.width > 0 && data.length > 0 ? (
                    <Svg width={layout.width} height={chartHeight + 40}>
                        {/* Grid Lines */}
                        {[0.25, 0.5, 0.75].map((pos) => (
                            <Rect
                                key={pos}
                                x="0"
                                y={chartHeight * pos}
                                width={layout.width}
                                height="1"
                                fill="#eee"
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
                                        fill={item.value > 0 ? "#FF5733" : "#eee"}
                                        stroke="#000"
                                        strokeWidth="1"
                                    />

                                    {/* Label (Day) */}
                                    <SvgText
                                        x={x + barWidth / 2}
                                        y={chartHeight + 20}
                                        fontSize="9"
                                        fill="#000"
                                        textAnchor="middle"
                                        fontFamily="SpaceGrotesk-Bold"
                                    >
                                        {item.label.toUpperCase()}
                                    </SvgText>

                                    {/* Value (only if > 0) */}
                                    {item.value > 0 && (
                                        <SvgText
                                            x={x + barWidth / 2}
                                            y={y - 8}
                                            fontSize="8"
                                            fill="#000"
                                            textAnchor="middle"
                                            fontFamily="SpaceGrotesk-Bold"
                                        >
                                            {item.value >= 1000 ? `${(item.value / 1000).toFixed(1)}K` : item.value}
                                        </SvgText>
                                    )}
                                </React.Fragment>
                            );
                        })}
                    </Svg>
                ) : (
                    <Text style={{ color: '#aaa', fontFamily: 'SpaceGrotesk-Bold', fontSize: 11, textTransform: 'uppercase' }}>NO_FINANCIAL_RECORDS</Text>
                )}
            </View>
        </View>
    );
}
