import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, CreditCard, DollarSign, Download, TrendingUp } from 'lucide-react-native';
import React, { useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EarningsChart } from '../../components/finance/EarningsChart';
import { useFinanceHistory } from '../../hooks/use-finance';

export default function FinanceDashboard() {
    const router = useRouter();
    const { type = 'earned' } = useLocalSearchParams<{ type: 'earned' | 'spent' }>();
    const [period, setPeriod] = useState<'week' | 'month' | 'year'>('week');

    const { chartData, transactions, totalAmount, avgPerItem, activeCount, isLoading } = useFinanceHistory(type, period);

    const isEarned = type === 'earned';
    const accentColor = isEarned ? '#22c55e' : '#22c55e'; // Keeping green for now, or maybe red for spent? 
    // Actually, spent is usually red/orange, but let's stick to green/brand for positivity or just neutral.
    // Let's use Green for Earned, White/Green for Spent to match Hub.
    const labelColor = isEarned ? '#22c55e' : '#fff';

    return (
        <View style={{ flex: 1, backgroundColor: '#000' }}>
            <StatusBar style="light" />
            <SafeAreaView style={{ flex: 1 }}>
                <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>

                    {/* Header */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16 }}>
                        <TouchableOpacity onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                            <ArrowLeft size={24} color="#fff" />
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 20 }}>
                                {isEarned ? 'Earnings' : 'Spending'}
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={{ padding: 8, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 10 }}>
                            <Download size={18} color="#fff" />
                        </TouchableOpacity>
                    </View>

                    {/* Summary Cards */}
                    <View style={{ paddingHorizontal: 20, marginBottom: 24 }}>
                        {/* Main Total */}
                        <View style={{
                            backgroundColor: '#0D0D0D', borderRadius: 24, padding: 24,
                            borderWidth: 1, borderColor: isEarned ? 'rgba(34,197,94,0.2)' : 'rgba(255,255,255,0.1)', marginBottom: 16
                        }}>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: '#ddd', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>
                                {isEarned ? 'Total Earned (Net)' : 'Total Spent'}
                            </Text>
                            <Text style={{ fontFamily: 'Syne-Bold', color: labelColor, fontSize: 48, lineHeight: 52 }}>
                                ₹{totalAmount.toLocaleString('en-IN')}
                            </Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 }}>
                                <View style={{ paddingHorizontal: 8, paddingVertical: 4, backgroundColor: isEarned ? 'rgba(34,197,94,0.1)' : 'rgba(255,255,255,0.1)', borderRadius: 6 }}>
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: labelColor, fontSize: 10 }}>+12%</Text>
                                </View>
                                <Text style={{ fontFamily: 'Outfit-Regular', color: '#bbb', fontSize: 12 }}>vs last period</Text>
                            </View>
                        </View>

                        {/* Stats Grid */}
                        <View style={{ flexDirection: 'row', gap: 12 }}>
                            <View style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' }}>
                                <View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: 'rgba(59,130,246,0.1)', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                                    <TrendingUp size={16} color="#3b82f6" />
                                </View>
                                <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 20 }}>₹{Math.round(avgPerItem).toLocaleString('en-IN')}</Text>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: '#bbb', fontSize: 10, marginTop: 4 }}>
                                    {isEarned ? 'Avg. per Job' : 'Avg. per Drop'}
                                </Text>
                            </View>
                            <View style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' }}>
                                <View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: 'rgba(167,139,250,0.1)', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                                    <CreditCard size={16} color="#a78bfa" />
                                </View>
                                <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 20 }}>{activeCount}</Text>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: '#bbb', fontSize: 10, marginTop: 4 }}>
                                    {isEarned ? 'Active Jobs' : 'Active Drops'}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* Chart Section */}
                    <View style={{ paddingHorizontal: 20, marginBottom: 32 }}>
                        {isLoading ? (
                            <ActivityIndicator size="small" color={accentColor} style={{ marginVertical: 40 }} />
                        ) : (
                            <EarningsChart data={chartData} period={period} onPeriodChange={setPeriod as any} />
                        )}
                    </View>

                    {/* Recent Transactions */}
                    <View style={{ paddingHorizontal: 20 }}>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#bbb', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16 }}>
                            Recent Transactions
                        </Text>

                        {transactions.length === 0 ? (
                            <Text style={{ color: '#444', fontFamily: 'Outfit-Regular', fontStyle: 'italic' }}>No transactions found.</Text>
                        ) : (
                            <View style={{ gap: 12 }}>
                                {transactions.map((t) => (
                                    <View key={t.id} style={{
                                        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                                        padding: 16, backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 16,
                                        borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)'
                                    }}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                                            <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: isEarned ? 'rgba(34,197,94,0.1)' : 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' }}>
                                                <DollarSign size={20} color={isEarned ? "#22c55e" : "#fff"} />
                                            </View>
                                            <View>
                                                <Text style={{ fontFamily: 'Outfit-Medium', color: '#fff', fontSize: 14 }}>{t.title}</Text>
                                                <Text style={{ fontFamily: 'Outfit-Regular', color: '#bbb', fontSize: 11 }}>{t.date.toLocaleDateString()}</Text>
                                            </View>
                                        </View>
                                        <View style={{ alignItems: 'flex-end' }}>
                                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: isEarned ? '#22c55e' : '#fff', fontSize: 16 }}>
                                                {isEarned ? '+' : '-'}₹{t.amount.toLocaleString()}
                                            </Text>
                                            <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: '#bbb', fontSize: 10 }}>
                                                {isEarned ? `from ${t.partyName}` : 'Paid'}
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
