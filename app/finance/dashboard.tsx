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
        <View style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
            <StatusBar style="dark" />
            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                
                <ScrollView contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>

                    {/* Navigation Header */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16 }}>
                        <TouchableOpacity onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 }}>
                                <ArrowLeft size={20} color="#111" />
                            </View>
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 28 }}>
                                {isEarned ? 'Earnings' : 'Expenses'}
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={{ 
                            width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2
                        }}>
                            <Download size={18} color="#111" />
                        </TouchableOpacity>
                    </View>

                    {/* Summary Card: Premium Lifted */}
                    <View style={{ paddingHorizontal: 20, marginBottom: 32 }}>
                        <View style={{
                            backgroundColor: isEarned ? '#fff' : '#111', borderRadius: 28, padding: 32,
                            shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 5,
                            marginBottom: 20
                        }}>
                            <Text style={{ 
                                fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', 
                                fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 8 
                            }}>
                                {isEarned ? 'Total Revenue' : 'Total Expenditure'}
                            </Text>
                            <Text style={{ fontFamily: 'Syne-Bold', color: isEarned ? '#111' : '#fff', fontSize: 48, lineHeight: 52 }}>
                                ₹{totalAmount.toLocaleString('en-IN')}
                            </Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 24 }}>
                                <View style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 }}>
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#10b981', fontSize: 11 }}>+12%</Text>
                                </View>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: isEarned ? '#9CA3AF' : '#6B7280', fontSize: 10 }}>VS PREVIOUS PERIOD</Text>
                            </View>
                        </View>

                        {/* Stats Flex: Soft Card */}
                        <View style={{ flexDirection: 'row', backgroundColor: '#fff', borderRadius: 24, padding: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 3 }}>
                            <View style={{ flex: 1, paddingVertical: 24, alignItems: 'center' }}>
                                <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 24 }}>₹{Math.round(avgPerItem).toLocaleString('en-IN')}</Text>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 10, marginTop: 4, textTransform: 'uppercase' }}>
                                    {isEarned ? 'Avg/Mission' : 'Avg/Drop'}
                                </Text>
                            </View>
                            <View style={{ width: 1, backgroundColor: '#F3F4F6', marginVertical: 20 }} />
                            <View style={{ flex: 1, paddingVertical: 24, alignItems: 'center' }}>
                                <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 24 }}>{activeCount}</Text>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 10, marginTop: 4, textTransform: 'uppercase' }}>
                                    {isEarned ? 'Active Missions' : 'Active Drops'}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* Chart Section */}
                    <View style={{ paddingHorizontal: 20, marginBottom: 40 }}>
                         <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 20 }}>Analytics Core</Text>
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
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 20, marginBottom: 24 }}>
                            Transaction Ledger
                        </Text>

                        {transactions.length === 0 ? (
                            <View style={{ padding: 48, backgroundColor: '#fff', borderRadius: 24, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 3 }}>
                                <TrendingUp size={32} color="#D1D5DB" style={{ marginBottom: 16 }} />
                                <Text style={{ color: '#9CA3AF', fontFamily: 'SpaceGrotesk-Bold', fontSize: 13 }}>No transaction data logged yet.</Text>
                            </View>
                        ) : (
                            <View style={{ backgroundColor: '#fff', borderRadius: 24, padding: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.05, shadowRadius: 20, elevation: 5 }}>
                                {transactions.map((t, idx) => {
                                    const isLast = idx === transactions.length - 1;
                                    return (
                                        <View key={t.id} style={{
                                            flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                                            padding: 20, borderBottomWidth: isLast ? 0 : 1, borderBottomColor: '#F3F4F6'
                                        }}>
                                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                                                <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: isEarned ? '#F0FDF4' : '#F3F4F6', alignItems: 'center', justifyContent: 'center' }}>
                                                    <DollarSign size={20} color={isEarned ? "#22c55e" : "#111"} />
                                                </View>
                                                <View>
                                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#111', fontSize: 15 }}>{t.title}</Text>
                                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 10 }}>{t.date.toLocaleDateString()}</Text>
                                                </View>
                                            </View>
                                            <View style={{ alignItems: 'flex-end' }}>
                                                <Text style={{ fontFamily: 'Syne-Bold', color: isEarned ? '#10b981' : '#ef4444', fontSize: 18 }}>
                                                    {isEarned ? '+' : '-'}₹{t.amount.toLocaleString()}
                                                </Text>
                                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 9, textTransform: 'uppercase' }}>
                                                    {isEarned ? `${t.partyName}` : 'Status Paid'}
                                                </Text>
                                            </View>
                                        </View>
                                    );
                                })}
                            </View>
                        )}
                    </View>

                </ScrollView>
            </SafeAreaView>
        </View>
    );
}
