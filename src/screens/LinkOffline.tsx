import React from 'react';
import { ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { Button, Eyebrow, GhostButton, Panel, TextLink } from '../ui/components';
import { WIDE, colors, type } from '../ui/theme';

/** Shown instead of a browser error page when an official link cannot be opened without internet. */
export default function LinkOffline({
  url, online, onPdf, onRetry, onBack,
}: { url: string; online: boolean; onPdf: () => void; onRetry: () => void; onBack: () => void }) {
  const { width } = useWindowDimensions();
  const wide = width >= WIDE;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.cream }} contentContainerStyle={[{ padding: 20, paddingBottom: 60 }, wide && { paddingHorizontal: 64, paddingTop: 48 }]}>
      <View style={{ maxWidth: 720, width: '100%', alignSelf: 'center' }}>
        <Eyebrow>Official link</Eyebrow>
        <Text style={[wide ? type.display : type.displayMobile, { marginTop: 8 }]}>Unable to open the link.</Text>

        <Panel color={colors.mustard} style={{ marginTop: 24, padding: 22 }}>
          <Text style={type.h3}>{online ? 'The link could not be opened.' : 'You are not connected to the internet.'}</Text>
          <Text style={[type.body, { marginTop: 8 }]}>
            Please turn on your Wi-Fi or internet, or download the PDF for the application guidelines and follow it when you have internet access.
          </Text>
        </Panel>

        <Text style={[type.small, { marginTop: 18 }]}>The address you tried to open:</Text>
        <Text selectable style={[type.body, { marginTop: 2 }]}>{url}</Text>

        <View style={{ marginTop: 26, gap: 12, maxWidth: 420 }}>
          <Button label="download pdf" onPress={onPdf} />
          <GhostButton label="try the link again" onPress={onRetry} />
        </View>
        <View style={{ marginTop: 22, alignSelf: 'flex-start' }}>
          <TextLink label="Back to my results" onPress={onBack} />
        </View>
        <Text style={[type.small, { marginTop: 18 }]}>The PDF is made on your device, so it works with no internet.</Text>
      </View>
    </ScrollView>
  );
}