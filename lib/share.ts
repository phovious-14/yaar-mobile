import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform, Share } from 'react-native';

function cleanFilename(value: string) {
    return value.replace(/[^a-z0-9_-]+/gi, '-').replace(/^-+|-+$/g, '').slice(0, 64) || 'yaar-summary';
}

export async function shareTextSummary(title: string, body: string, filenameSeed = title) {
    if (Platform.OS === 'web' || !(await Sharing.isAvailableAsync())) {
        await Share.share({ title, message: body });
        return;
    }

    const file = new File(Paths.cache, `${cleanFilename(filenameSeed)}.txt`);
    if (file.exists) file.delete();
    file.create();
    file.write(body);
    await Sharing.shareAsync(file.uri, {
        dialogTitle: title,
        mimeType: 'text/plain',
        UTI: 'public.plain-text',
    });
}
