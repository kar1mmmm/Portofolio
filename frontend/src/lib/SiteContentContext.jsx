import { createContext, useContext, useEffect, useState } from 'react';
import {
  achievementTimeline,
  educationTimeline,
  experienceTimeline,
  focusAreas,
  practicumReports,
  profileData,
  skillGroups,
} from '../data/siteData';
import { fetchSiteContent } from './api';
import { stripEmDashDeep } from './textSanitizer';

const LEGACY_PROFILE_AVATAR_REGEX = /^\/images\/profile\.svg$/i;

export function normalizeProfileAvatarUrl(url) {
  const rawAvatar = typeof url === 'string' ? url.trim() : '';
  return !rawAvatar || LEGACY_PROFILE_AVATAR_REGEX.test(rawAvatar)
    ? profileData.avatarUrl
    : rawAvatar;
}

function normalizeIncomingProfile(incomingProfile) {
  if (!incomingProfile || typeof incomingProfile !== 'object') return profileData;
  const merged = { ...profileData, ...incomingProfile };
  return {
    ...merged,
    avatarUrl: normalizeProfileAvatarUrl(merged.avatarUrl),
  };
}

const fallbackContent = {
  profile: profileData,
  focusAreas,
  educationTimeline,
  experienceTimeline,
  achievementTimeline,
  skillGroups,
  practicumReports,
};

const SiteContentContext = createContext(fallbackContent);

export function SiteContentProvider({ children }) {
  const [content, setContent] = useState(fallbackContent);

  useEffect(() => {
    let active = true;

    async function loadContent() {
      try {
        const res = await fetchSiteContent();
        if (!active || !res?.data) return;

        const incoming = stripEmDashDeep(res.data);
        setContent({
          profile: normalizeIncomingProfile(incoming.profile),
          focusAreas: Array.isArray(incoming.focusAreas) ? incoming.focusAreas : focusAreas,
          educationTimeline: Array.isArray(incoming.educationTimeline)
            ? incoming.educationTimeline
            : educationTimeline,
          experienceTimeline: Array.isArray(incoming.experienceTimeline)
            ? incoming.experienceTimeline
            : experienceTimeline,
          achievementTimeline: Array.isArray(incoming.achievementTimeline)
            ? incoming.achievementTimeline
            : achievementTimeline,
          skillGroups: Array.isArray(incoming.skillGroups) ? incoming.skillGroups : skillGroups,
          practicumReports: Array.isArray(incoming.practicumReports)
            ? incoming.practicumReports
            : practicumReports,
        });
      } catch {
        // Pertahankan fallback statis siteData.js secara senyap bila API tidak aktif
      }
    }

    loadContent();
    return () => {
      active = false;
    };
  }, []);

  return <SiteContentContext.Provider value={content}>{children}</SiteContentContext.Provider>;
}

export function useSiteContent() {
  return useContext(SiteContentContext);
}
