import { useEffect, useState } from 'react';

export default function DualScreenCollage({
  project,
  align = 'right',
  priority = false,
}) {
  const [swapped, setSwapped] = useState(false);

  useEffect(() => {
    setSwapped(false);
  }, [project?.slug]);

  const images =
    Array.isArray(project?.images) && project.images.length > 0
      ? project.images
      : project?.thumbnailUrl
        ? [
            {
              id: 0,
              url: project.thumbnailUrl,
              alt: project.thumbnailAlt || project.title || '',
            },
          ]
        : [];

  const primary = images[0] || {
    url: project?.thumbnailUrl,
    alt: project?.thumbnailAlt || project?.title || '',
  };
  const secondary = images.length > 1 ? images[1] : null;

  if (!primary?.url) return null;

  if (!secondary) {
    return (
      <div className="fp-collage-single">
        <img
          src={primary.url}
          alt={primary.alt}
          width="800"
          height="450"
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
        />
      </div>
    );
  }

  const backImg = swapped ? secondary : primary;
  const frontImg = swapped ? primary : secondary;

  return (
    <div className={`fp-collage${align === 'left' ? ' fp-collage-left' : ''}`}>
      <div className="fp-collage-back">
        <img
          src={backImg.url}
          alt={backImg.alt}
          width="800"
          height="450"
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
        />
      </div>

      <button
        type="button"
        className="fp-collage-front"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setSwapped((prev) => !prev);
        }}
        aria-label={`Tukar layar pratinjau ${project.title}`}
        title="Klik untuk menukar layar utama"
      >
        <img
          src={frontImg.url}
          alt={frontImg.alt}
          width="800"
          height="450"
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
        />
      </button>
    </div>
  );
}
