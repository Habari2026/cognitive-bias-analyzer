import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Cognitive Bias Analyzer',
  description: 'Identify potential cognitive biases in written analysis using the Swiss Federal Intelligence Service framework',
  keywords: ['cognitive bias', 'critical thinking', 'analysis', 'decision making', 'FIS', 'Kahneman'],
  openGraph: {
    title: 'Cognitive Bias Analyzer',
    description: 'Identify potential blind spots in your written analysis',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
