import type { Metadata } from 'next';
import { ThemeProvider } from 'next-themes';
import './globals.css';
export const metadata: Metadata = {title:'Open Dashboard Kit | Analytics',description:'An open-source dashboard toolkit for developers and AI agents.'};
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="en" suppressHydrationWarning><body><ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>{children}</ThemeProvider></body></html>;}
