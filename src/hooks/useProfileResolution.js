import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { mergedIntoId, preferredNominee } from '@/lib/nomineeMerge';

// A superseded duplicate row resolves to its canonical master, so a legacy id or
// a cached share link always lands on the current verified profile.
async function resolveCanonicalNominee(nominee) {
    const masterId = mergedIntoId(nominee);
    if (!masterId) return nominee;
    try {
        const master = await base44.entities.Nominee.get(masterId);
        return master || nominee;
    } catch {
        return nominee;
    }
}

export function useProfileResolution(targetId, targetEmail) {
    return useQuery({
        queryKey: ['unified-profile', targetId, targetEmail],
        queryFn: async () => {
            let resolvedUserId = null;
            let resolvedUserEmail = targetEmail;

            const result = {
                user: null,
                nominee: null,
                provider: null,
                employer: null,
                startup: null,
                investor: null,
            };

            // 1. Resolve base User identity (either by ID if the target ID is a User ID, or email)
            // However, targetId could represent a Nominee ID, Startup ID, etc.
            // Let's first carefully determine the actual email associated with whoever we are looking up.

            // A public slug is the address the archive plates print, so it has to land on
            // the same record its canonical id does. Resolve it before the id lookups run.
            let lookupId = targetId;
            if (targetId && !/^[0-9a-f]{24}$/i.test(targetId)) {
                const bySlug = await base44.entities.Nominee.filter({ public_slug: targetId }).catch(() => []);
                if (bySlug.length) lookupId = bySlug[0].id;
            }

            // Try finding by targetId across possible entities if email isn't provided directly
            if (!resolvedUserEmail && lookupId) {
                // 1. Check User
                try {
                    const userCheck = await base44.entities.User.filter({ id: lookupId });
                    if (userCheck.length > 0) {
                        resolvedUserEmail = userCheck[0].email;
                        result.user = userCheck[0];
                    }
                } catch (e) {
                    console.warn("Failed resolving User ID:", e);
                }

                // 2. Check Nominee
                if (!resolvedUserEmail) {
                    try {
                        const nomineeCheck = await base44.entities.Nominee.filter({ id: lookupId });
                        if (nomineeCheck.length > 0) {
                            const canonicalNominee = await resolveCanonicalNominee(nomineeCheck[0]);
                            resolvedUserEmail = canonicalNominee.nominee_email;
                            result.nominee = canonicalNominee;
                            // Authoritative owner link — use it when the nominee's
                            // contact email doesn't match a User account (e.g. an
                            // admin-approved claim). Resolves the User record that
                            // holds governed personalization and the viral-post
                            // feature flag, without disturbing email-keyed lookups.
                            if (canonicalNominee.claimed_by_user_id && !result.user) {
                                try {
                                    const claimedUser = await base44.entities.User.filter({ id: canonicalNominee.claimed_by_user_id });
                                    if (claimedUser.length > 0) result.user = claimedUser[0];
                                } catch (e) {
                                    console.warn("Failed resolving claimed_by_user_id:", e);
                                }
                            }
                        }
                    } catch (e) {
                        console.warn("Failed resolving Nominee ID:", e);
                    }
                }

                // 3. Check Startup
                if (!resolvedUserEmail) {
                    try {
                        const startupCheck = await base44.entities.StartupProfile.filter({ id: lookupId });
                        if (startupCheck.length > 0) {
                            resolvedUserEmail = startupCheck[0].founder_email;
                            result.startup = startupCheck[0];
                        }
                    } catch (e) {
                        console.warn("Failed resolving Startup ID:", e);
                    }
                }
            }

            if (resolvedUserEmail) {
                const [
                    users,
                    nominees,
                    providers,
                    employers,
                    startups,
                    investors
                ] = await Promise.all([
                    !result.user ? base44.entities.User.filter({ email: resolvedUserEmail }).catch(() => []) : Promise.resolve([result.user]),
                    !result.nominee ? base44.entities.Nominee.filter({ nominee_email: resolvedUserEmail }).catch(() => []) : Promise.resolve([result.nominee]),
                    base44.entities.Profile.filter({ user_email: resolvedUserEmail }).catch(() => []),
                    base44.entities.Employer.filter({ owner_email: resolvedUserEmail }).catch(() => []),
                    !result.startup ? base44.entities.StartupProfile.filter({ founder_email: resolvedUserEmail }).catch(() => []) : Promise.resolve([result.startup]),
                    base44.entities.InvestorProfile.filter({ user_email: resolvedUserEmail }).catch(() => []),
                ]);

                result.user = users[0] || result.user;
                result.nominee = result.nominee || (nominees.length ? await resolveCanonicalNominee(preferredNominee(nominees)) : null);
                result.provider = providers[0] || null;
                result.employer = employers[0] || null;
                result.startup = startups[0] || result.startup;
                result.investor = investors[0] || null;
            }

            return result;
        },
        enabled: !!(targetId || targetEmail)
    });
}