import ChatbotClient from './ChatbotClient';
export default async function AIChatbotPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <ChatbotClient locale={locale} />;
}
