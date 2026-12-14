import { createClientFromRequest } from 'npm:@base44/sdk@0.5.0';
import { parse } from "https://deno.land/std@0.224.0/csv/mod.ts";

// The fetch must never reach an internal service or cloud metadata endpoint.
function isPrivateHost(hostname) {
    const host = (hostname || '').toLowerCase();
    if (!host) return true;
    if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.internal') || host.endsWith('.local')) return true;
    if (host.startsWith('[') || host.includes(':')) return true;
    const parts = host.split('.');
    if (parts.length !== 4 || !parts.every(p => /^\d+$/.test(p))) return false;
    const [a, b] = parts.map(Number);
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    return false;
}

Deno.serve(async (req) => {
    try {
        // Only a signed-in member may ask the backend to fetch a file for them.
        const base44 = createClientFromRequest(req);
        const caller = await base44.auth.me().catch(() => null);
        if (!caller) {
            return new Response(JSON.stringify({ success: false, error: 'Unauthorized' }), { status: 401 });
        }

        const { file_url } = await req.json();
        if (!file_url) {
            throw new Error('file_url is required.');
        }

        let parsedUrl;
        try {
            parsedUrl = new URL(file_url);
        } catch {
            return new Response(JSON.stringify({ success: false, error: 'file_url is not a valid URL' }), { status: 400 });
        }
        if (!['http:', 'https:'].includes(parsedUrl.protocol) || isPrivateHost(parsedUrl.hostname)) {
            return new Response(JSON.stringify({ success: false, error: 'file_url is not an allowed origin' }), { status: 400 });
        }

        const response = await fetch(parsedUrl.href);
        if (!response.ok) {
            throw new Error(`Failed to fetch file from URL: ${response.statusText}`);
        }
        const csvText = await response.text();

        // The parse function with skipFirstRow uses the first row as headers
        // and returns an array of objects, which is exactly what we need.
        const records = await parse(csvText, {
            skipFirstRow: true,
            lazy: false,
        });

        return new Response(JSON.stringify({ success: true, data: records }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        });

    } catch (error) {
        console.error('CSV Parsing Error in Backend:', error);
        return new Response(JSON.stringify({ success: false, error: error.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
        });
    }
});