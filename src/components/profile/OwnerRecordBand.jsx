import { Link } from 'react-router-dom';
import { PenLine } from 'lucide-react';

// The owner's way forward, seated in the record's own frame.
//
// A Fellow who arrives on their own record from a shared link has no other visible
// route into the editor: the machine's Edit menu lives in the chrome, and on a phone
// it is easy never to open. This band names the record as theirs and puts the door in
// the page they are already reading. Nothing here is read by discovery or scoring.
export default function OwnerRecordBand() {
    return (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-editorial-copper/40 bg-editorial-navy px-4 py-3 md:px-8">
            <div className="min-w-0">
                <p className="font-body text-[10px] font-semibold uppercase tracking-[0.2em] text-editorial-gold">
                    Your record
                </p>
                <p className="mt-0.5 font-body text-[12px] leading-snug text-editorial-cream/75">
                    Identity, verification and the pages of this book are filled in from your record.
                </p>
            </div>
            <Link
                to="/record"
                className="inline-flex shrink-0 items-center gap-2 rounded border border-editorial-copper bg-editorial-copper px-3 py-2 font-body text-[10px] font-bold uppercase tracking-[0.16em] text-editorial-cream"
            >
                <PenLine className="h-3.5 w-3.5" />
                Open your record
            </Link>
        </div>
    );
}