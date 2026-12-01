// Phones (Android and iOS): make a PDF file from print-ready HTML, then open the share sheet so the
// student can save it to Files or Drive. Works without internet. The web version is pdf.web.ts.
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Report, reportToHtml } from './report';

export async function savePdf(report: Report, _filename: string): Promise<void> {
  const { uri } = await Print.printToFileAsync({ html: reportToHtml(report) });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: 'Save your results' });
  } else {
    throw new Error('sharing-not-available');
  }
}