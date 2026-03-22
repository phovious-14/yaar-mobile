import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, CreditCard, DollarSign, Download, TrendingUp } from 'lucide-react-native';
import React, { useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EarningsChart } from '../../components/finance/EarningsChart';
import { useFinanceHistory } from '../../hooks/use-finance';
import Theme from '../../constants/Theme';

export default function FinanceDashboard() {
    const router = useRouter();
    const { type = 'earned' } = useLocalSearchParams<{ type: 'earned' | 'spent' }>();
    const [period, setPeriod] = useState<'week' | 'month' | 'year'>('week');

    const { chartData, transactions, totalAmount, avgPerItem, activeCount, isLoading } = useFinanceHistory(type, period);

    const isEarned = type === 'earned';
    const accentColor = '#FF5733'; // Yaar Orange for highlights

    return (
        <View style={{ flex: 1, backgroundColor: '#fff' }}>
            <StatusBar style="dark" />
            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                {/* Header Accent */}
                <View style={{ height: 4, backgroundColor: '#000' }} />
                
                <ScrollView contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>

                    {/* Navigation Header */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16 }}>
                        <TouchableOpacity onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                            <ArrowLeft size={24} color="#000" />
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 24, textTransform: 'uppercase', fontStyle: 'italic' }}>
                                {isEarned ? 'EARNINGS_LOG' : 'EXPENSE_LOG'}
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={{ 
                            padding: 10, backgroundColor: '#fff', borderRadius: 0, borderWidth: 1, borderColor: '#000',
                        }}>
                            <Download size={18} color="#000" />
                        </TouchableOpacity>
                    </View>

                    {/* Summary Card: Flattened */}
                    <View style={{ paddingHorizontal: 20, marginBottom: 32 }}>
                        <View style={{
                            backgroundColor: isEarned ? '#fff' : '#000', borderRadius: 0, padding: 24,
                            borderWidth: 1, borderColor: '#000', marginBottom: 20
                        }}>
                            <Text style={{ 
                                fontFamily: 'SpaceGrotesk-Bold', color: '#888', 
                                fontSize: 10, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 8 
                            }}>
                                // {isEarned ? 'TOTAL_REVENUE_NET' : 'TOTAL_EXPENDITURE'}
                            </Text>
                            <Text style={{ fontFamily: 'Syne-Bold', color: isEarned ? '#000' : '#fff', fontSize: 52, lineHeight: 56 }}>
                                ₹{totalAmount.toLocaleString('en-IN')}
                            </Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16 }}>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#FF5733', fontSize: 11 }}>+12%</Text>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: isEarned ? '#888' : '#aaa', fontSize: 10, textTransform: 'uppercase' }}>VS_PREVIOUS_PERIOD</Text>
                            </View>
                        </View>

                        {/* Stats Flex: No boxes, just dividers */}
                        <View style={{ flexDirection: 'row', borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#000' }}>
                            <View style={{ flex: 1, paddingVertical: 20, borderRightWidth: 1, borderColor: '#000' }}>
                                <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 24 }}>₹{Math.round(avgPerItem).toLocaleString('en-IN')}</Text>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 9, marginTop: 4, textTransform: 'uppercase' }}>
                                    {isEarned ? 'AVG_PER_MISSION' : 'AVG_PER_DROP'}
                                </Text>
                            </View>
                            <View style={{ flex: 1, paddingVertical: 20, paddingLeft: 20 }}>
                                <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 24 }}>{activeCount}</Text>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 9, marginTop: 4, textTransform: 'uppercase' }}>
                                    {isEarned ? 'ACTIVE_MISSIONS' : 'ACTIVE_DROPS'}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* Chart Section */}
                    <View style={{ paddingHorizontal: 20, marginBottom: 32 }}>
                         <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 18, textTransform: 'uppercase', fontStyle: 'italic' }}>ANALYTICS_CORE</Text>
                        </View>
                        {isLoading ? (
                            <View style={{ height: 220, alignItems: 'center', justifyContent: 'center' }}>
                                <ActivityIndicator size="small" color="#000" />
                            </View>
                        ) : (
                            <EarningsChart data={chartData} period={period} onPeriodChange={setPeriod as any} />
                        )}
                    </View>

                    {/* Recent Transactions */}
                    <View style={{ paddingHorizontal: 20 }}>
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 18, textTransform: 'uppercase', fontStyle: 'italic', marginBottom: 20 }}>
                            TRANSACTION_LEDGER
                        </Text>

                        {transactions.length === 0 ? (
                            <View style={{ padding: 32, borderStyle: 'dashed', borderWidth: 1, borderColor: '#ddd', alignItems: 'center' }}>
                                <Text style={{ color: '#aaa', fontFamily: 'SpaceGrotesk-Bold', fontSize: 11, textTransform: 'uppercase' }}>NO_DATA_LOGGED</Text>
                            </View>
                        ) : (
                            <View>
                                {transactions.map((t) => (
                                    <View key={t.id} style={{
                                        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                                        paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#eee'
                                    }}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                                            <View style={{ width: 40, height: 40, borderRadius: 0, backgroundColor: isEarned ? '#fff' : '#000', borderWidth: 1, borderColor: '#000', alignItems: 'center', justifyContent: 'center' }}>
                                                <DollarSign size={18} color={isEarned ? "#000" : "#fff"} />
                                            </View>
                                            <View>
                                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 13, textTransform: 'uppercase' }}>{t.title}</Text>
                                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 10 }}>{t.date.toLocaleDateString()}</Text>
                                            </View>
                                        </View>
                                        <View style={{ alignItems: 'flex-end' }}>
                                            <Text style={{ fontFamily: 'Syne-Bold', color: isEarned ? '#000' : '#FF5733', fontSize: 18 }}>
                                                {isEarned ? '+' : '-'}₹{t.amount.toLocaleString()}
                                            </Text>
                                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#aaa', fontSize: 9, textTransform: 'uppercase' }}>
                                                {isEarned ? `FROM_${t.partyName?.toUpperCase()}` : 'STATUS_PAID'}
                                            </Text>
                                        </View>
                                    </View>
                                ))}
                            </View>
                        )}
                    </View>

                </ScrollView>
            </SafeAreaView>
        </View>
    );
}
