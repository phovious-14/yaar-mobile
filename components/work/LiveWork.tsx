import { ArrowRight, Check, Circle, Clock3, LucideIcon } from 'lucide-react-native';
import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import { Text } from '@/components/ui/Typography';
import Theme from '../../constants/Theme';

export type ProgressStep = {
    label: string;
    complete?: boolean;
    active?: boolean;
};

export function LiveProgress({ steps }: { steps: ProgressStep[] }) {
    return (
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginTop: 18, paddingTop: 2 }}>
            {steps.map((step, index) => {
                const color = step.complete ? Theme.colors.accent : step.active ? Theme.colors.info : Theme.colors.border.medium;
                return (
                    <React.Fragment key={step.label}>
                        <View style={{ flex: 1, alignItems: 'center' }}>
                            <View style={{ zIndex: 1, width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: step.complete ? Theme.colors.accent : step.active ? Theme.colors.infoSoft : Theme.colors.card, borderWidth: 2, borderColor: color }}>
                                {step.complete ? <Check size={15} color="#FFFFFF" strokeWidth={3} /> : step.active ? <Clock3 size={13} color={color} /> : <Circle size={10} color={color} />}
                            </View>
                            <Text numberOfLines={2} style={{ minHeight: 34, marginTop: 7, paddingHorizontal: 2, textAlign: 'center', color: step.complete || step.active ? Theme.colors.text.primary : Theme.colors.text.dim, fontSize: 10, lineHeight: 14, fontWeight: step.active ? '800' : '700' }}>{step.label}</Text>
                        </View>
                        {index < steps.length - 1 ? <View style={{ zIndex: 0, position: 'absolute', left: `${(index + 0.5) * (100 / steps.length)}%`, top: 16, width: `${100 / steps.length}%`, height: 2, backgroundColor: step.complete ? Theme.colors.accent : Theme.colors.border.default }} /> : null}
                    </React.Fragment>
                );
            })}
        </View>
    );
}

export function ActionRow({ icon: Icon, title, detail, tone = 'info', onPress }: { icon: LucideIcon; title: string; detail: string; tone?: 'action' | 'info' | 'success'; onPress: () => void }) {
    const color = tone === 'action' ? Theme.colors.primary : tone === 'success' ? Theme.colors.success : Theme.colors.info;
    return (
        <TouchableOpacity onPress={onPress} activeOpacity={0.76} style={{ minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle }}>
            <View style={{ width: 40, height: 40, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: tone === 'action' ? Theme.colors.primarySoft : tone === 'success' ? Theme.colors.successSoft : Theme.colors.infoSoft }}><Icon size={19} color={color} /></View>
            <View style={{ flex: 1 }}><Text style={{ color: Theme.colors.text.primary, fontSize: 14, fontWeight: '800' }}>{title}</Text><Text numberOfLines={2} style={{ color: Theme.colors.text.muted, fontSize: 11, lineHeight: 16, marginTop: 3 }}>{detail}</Text></View>
            <ArrowRight size={17} color={Theme.colors.text.dim} />
        </TouchableOpacity>
    );
}
