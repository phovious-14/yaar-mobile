import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui/Typography';

import Theme from '../../constants/Theme';
import { mobileAssetSource } from '../../lib/api/mobile-client';
import { InquiryAttachment } from '../../types';

type AssetSource = { uri: string; headers: { Authorization: string } };

export function AttachmentGrid({ attachments = [] }: { attachments?: InquiryAttachment[] }) {
    const [sources, setSources] = useState<Record<string, AssetSource>>({});

    useEffect(() => {
        let active = true;
        Promise.all(
            attachments.map(async attachment => [attachment.id, await mobileAssetSource(attachment.content_path)] as const),
        )
            .then(entries => {
                if (active) setSources(Object.fromEntries(entries));
            })
            .catch(() => {
                if (active) setSources({});
            });
        return () => { active = false; };
    }, [attachments]);

    if (!attachments.length) return null;
    return (
        <View style={{ marginBottom: 24 }}>
            <Text style={{ color: Theme.colors.text.secondary, fontFamily: 'System', fontWeight: '700', fontSize: 12, marginBottom: 10 }}>Product photos</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {attachments.map(attachment => (
                    <View key={attachment.id} style={{ width: 92, aspectRatio: 1, borderRadius: 8, overflow: 'hidden', borderWidth: 1, borderColor: Theme.colors.border.default, backgroundColor: Theme.colors.elevated }}>
                        {sources[attachment.id] ? (
                            <Image source={sources[attachment.id]} style={{ width: '100%', height: '100%' }} contentFit="cover" transition={120} />
                        ) : (
                            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 8 }}>
                                <Text numberOfLines={2} style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontSize: 10, textAlign: 'center' }}>{attachment.filename}</Text>
                            </View>
                        )}
                    </View>
                ))}
            </View>
        </View>
    );
}
