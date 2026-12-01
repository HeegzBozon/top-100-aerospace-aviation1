import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';

// A dead address has to answer as a dead address. The app is drawn on the client, so the
// status a crawler reads is the one this surface prints once it is standing: the meta is
// appended when the page is on the screen and taken away when it leaves, never before the
// address has been read.
export default function PageNotFound() {
  const location = useLocation();
  const pageName = location.pathname.replace(/^\/+|\/+$/g, '');

  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'prerender-status-code';
    meta.content = '404';
    document.head.appendChild(meta);
    return () => {
      meta.remove();
    };
  }, []);

  const { data: authData, isFetched } = useQuery({
    queryKey: ['user'],
    queryFn: async () => {
      try {
        const user = await base44.auth.me();
        return { user, isAuthenticated: true };
      } catch (error) {
        return { user: null, isAuthenticated: false };
      }
    }
  });

  return (
    <div className="min-h-screen bg-editorial-cream px-6 py-16 font-body text-editorial-navy md:py-24">
      <div className="mx-auto w-full max-w-xl">
        <p className="pd-label">Not on the manifest</p>
        <p className="mt-6 font-heading text-[92px] leading-none tracking-tight md:text-[120px]">404</p>
        <div className="pd-rule mt-6" />

        <h1 className="mt-8 font-heading text-3xl leading-tight md:text-4xl">
          This address carries no record.
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-editorial-navy/75">
          {pageName ? (
            <>
              Nothing is filed under <span className="font-semibold text-editorial-navy">{pageName}</span>.
            </>
          ) : (
            'Nothing is filed here.'
          )}{' '}
          It may have moved, or the link may have been cut short.
        </p>

        {isFetched && authData?.isAuthenticated && authData.user?.role === 'admin' && (
          <div className="mt-8 border border-editorial-copper/40 bg-editorial-sand/50 p-4">
            <p className="pd-label">Admin note</p>
            <p className="mt-2 text-sm leading-relaxed text-editorial-navy/75">
              No surface is registered at this address. If it should exist, it has not been built yet.
            </p>
          </div>
        )}

        <Link to="/" className="pd-acct-link mt-10 inline-flex">
          Return to the title screen
        </Link>
      </div>
    </div>
  );
}