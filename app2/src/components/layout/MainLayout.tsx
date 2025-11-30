import { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

interface MainLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
}

export function MainLayout({ children, title, subtitle }: MainLayoutProps) {
  const showHeader = title !== '';
  
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="pl-56">
        {showHeader && <Header title={title} subtitle={subtitle} />}
        <main className="p-4">{children}</main>
      </div>
    </div>
  );
}
