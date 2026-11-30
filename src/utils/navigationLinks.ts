export interface MobileNavLinkItem {
  to: string;
  label: string;
  matchPrefix?: boolean;
}

export const MOBILE_NAV_LINKS: MobileNavLinkItem[] = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'All Services', matchPrefix: true },
  { to: '/residential-cleaning', label: 'Residential Cleaning' },
  { to: '/commercial-cleaning', label: 'Commercial Cleaning' },
  { to: '/pricing', label: 'Pricing & Packages' },
  { to: '/locations', label: 'Melbourne Locations', matchPrefix: true },
  { to: '/about', label: 'About Us' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact Us' },
];

export function isNavRouteActive(
  currentPathname: string,
  targetPath: string,
  matchPrefix = false
): boolean {
  if (targetPath === '/') {
    return currentPathname === '/';
  }
  if (matchPrefix) {
    return (
      currentPathname === targetPath ||
      currentPathname.startsWith(`${targetPath}/`)
    );
  }
  return currentPathname === targetPath;
}
