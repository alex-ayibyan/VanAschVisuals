import SiteHeader from '@/components/portfolio/SiteHeader';
import SiteFooter from '@/components/portfolio/SiteFooter';
import SmoothScroll from '@/components/site/SmoothScroll';
import RevealOnScroll from '@/components/site/RevealOnScroll';
import PageTransition from '@/components/site/PageTransition';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SmoothScroll />
      <RevealOnScroll />
      <SiteHeader />
      <PageTransition>
        <main>{children}</main>
        <SiteFooter />
      </PageTransition>
    </>
  );
}
