import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Password Manager - Secure Vault',
  description: 'Generate and store passwords securely with client-side encryption',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

