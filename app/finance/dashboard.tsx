import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowDownLeft, ArrowLeft, ArrowUpRight, CreditCard, DollarSign, Download, TrendingUp } from 'lucide-react-native';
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
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 24, letterSpacing: -0.5 }}>
                                {isEarned ? 'Earnings' : 'Expenses'}
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={{ 
                            width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2
                        }}>
                            <Download size={18} color="#111" />
                        </TouchableOpacity>
                    </View>

                    {/* Summary Card: High-End Minimalist */}
                    <View style={{ paddingHorizontal: 20, marginBottom: 24 }}>
                        <View style={{
                            backgroundColor: isEarned ? '#fff' : '#111', borderRadius: 32, padding: 28,
                            shadowColor: '#000', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.08, shadowRadius: 24, elevation: 8,
                            marginBottom: 20
                        }}>
                            <Text style={{ 
                                fontFamily: 'SpaceGrotesk-Bold', color: '#94A3B8', 
                                fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 12 
                            }}>
                                {isEarned ? 'Current Revenue' : 'Total Spent'}
                            </Text>
                            <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                                <Text style={{ fontFamily: 'Syne-Bold', color: isEarned ? '#111' : '#fff', fontSize: 20, marginTop: 4, marginRight: 4 }}>₹</Text>
                                <Text style={{ fontFamily: 'Syne-Bold', color: isEarned ? '#111' : '#fff', fontSize: 44, letterSpacing: -1 }}>
                                    {totalAmount.toLocaleString('en-IN')}
                                </Text>
                            </View>
                            
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 28 }}>
                                <View style={{ backgroundColor: 'rgba(16, 185, 129, 0.12)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12 }}>
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#10b981', fontSize: 12 }}>+12.4%</Text>
                                </View>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: isEarned ? '#94A3B8' : '#64748B', fontSize: 11 }}>VS PREVIOUS PERIOD</Text>
                            </View>
                        </View>

                        {/* Stats Row: Refined Divider */}
                        <View style={{ flexDirection: 'row', backgroundColor: '#fff', borderRadius: 24, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.04, shadowRadius: 16, elevation: 3 }}>
                            <View style={{ flex: 1, alignItems: 'center' }}>
                                <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 22 }}>₹{Math.round(avgPerItem).toLocaleString('en-IN')}</Text>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#94A3B8', fontSize: 10, marginTop: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                    {isEarned ? 'Avg/Drop' : 'Avg/Cost'}
                                </Text>
                            </View>
                            <View style={{ width: 1, backgroundColor: '#F1F5F9', marginVertical: 8 }} />
                            <View style={{ flex: 1, alignItems: 'center' }}>
                                <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 22 }}>{activeCount}</Text>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#94A3B8', fontSize: 10, marginTop: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                    {isEarned ? 'Live Drops' : 'Purchases'}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* Analytics Core Section */}
                    <View style={{ paddingHorizontal: 20, marginBottom: 32 }}>
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 20, marginBottom: 16, marginLeft: 4 }}>Analytics Core</Text>
                        {isLoading ? (
                            <View style={{ height: 220, alignItems: 'center', justifyContent: 'center' }}>
                                <ActivityIndicator size="small" color="#000" />
                            </View>
                        ) : (
                            <EarningsChart data={chartData} period={period} onPeriodChange={setPeriod as any} />
                        )}
                    </View>

                    {/* Transaction Ledger: Modern List */}
                    <View style={{ paddingHorizontal: 20 }}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, paddingHorizontal: 4 }}>
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 20 }}>
                                Transaction Ledger
                            </Text>
                            <TouchableOpacity>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#FF5733', fontSize: 12 }}>VIEW ALL</Text>
                            </TouchableOpacity>
                        </View>

                        {transactions.length === 0 ? (
                            <View style={{ padding: 48, backgroundColor: '#fff', borderRadius: 24, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 3 }}>
                                <TrendingUp size={32} color="#CBD5E1" style={{ marginBottom: 16 }} />
                                <Text style={{ color: '#94A3B8', fontFamily: 'SpaceGrotesk-Bold', fontSize: 14 }}>No transactions registered.</Text>
                            </View>
                        ) : (
                            <View style={{ backgroundColor: '#fff', borderRadius: 28, padding: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.06, shadowRadius: 24, elevation: 6 }}>
                                {transactions.map((t, idx) => {
                                    const isLast = idx === transactions.length - 1;
                                    return (
                                        <View key={t.id} style={{
                                            flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                                            padding: 16, borderBottomWidth: isLast ? 0 : 1, borderBottomColor: '#F1F5F9'
                                        }}>
                                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                                                <View style={{ 
                                                    width: 48, height: 48, borderRadius: 16, 
                                                    backgroundColor: isEarned ? '#F0FDF4' : '#F8FAFC', 
                                                    alignItems: 'center', justifyContent: 'center' 
                                                }}>
                                                    {isEarned ? (
                                                        <ArrowUpRight size={20} color="#22c55e" strokeWidth={2.5} />
                                                    ) : (
                                                        <ArrowDownLeft size={20} color="#64748B" strokeWidth={2.5} />
                                                    )}
                                                </View>
                                                <View>
                                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#1E293B', fontSize: 15 }}>{t.title}</Text>
                                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#94A3B8', fontSize: 11, marginTop: 2 }}>
                                                        {t.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                                    </Text>
                                                </View>
                                            </View>
                                            <View style={{ alignItems: 'flex-end' }}>
                                                <Text style={{ fontFamily: 'Syne-Bold', color: isEarned ? '#059669' : '#E11D48', fontSize: 18 }}>
                                                    {isEarned ? '+' : '-'}₹{t.amount.toLocaleString()}
                                                </Text>
                                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#94A3B8', fontSize: 10, textTransform: 'uppercase', marginTop: 2 }}>
                                                    {isEarned ? `${t.partyName?.split(' ')[0]}` : 'PAID'}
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
