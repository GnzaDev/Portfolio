export interface ProjectShot {
  /** Base name of the captures in public/projects: `<name>.webp`, plus `<name>-2.webp` (iso, stack, fan) and `<name>-3.webp` (fan). */
  name: string;
  /** iso: two layers on a steep plane. tilt: one rotated screen. stack: a flat screen with a detail panel on top. fan: three overlapping cards. */
  layout: 'iso' | 'tilt' | 'stack' | 'fan';
}

/** Close-up of the real interface, cropped by the card. Angles and positions live in CSS. */
export const ProjectMockup = ({ shot, title }: { shot: ProjectShot; title: string }) => (
  <div className={`work-shot work-shot--${shot.layout}`}>
    <div className="work-shot-rig">
      <img className="work-shot-main" src={`/projects/${shot.name}.webp`} alt={`Interfaz de ${title}`} loading="lazy" decoding="async" />
      {shot.layout !== 'tilt' && <img className="work-shot-extra" src={`/projects/${shot.name}-2.webp`} alt="" loading="lazy" decoding="async" />}
      {shot.layout === 'fan' && <img className="work-shot-detail" src={`/projects/${shot.name}-3.webp`} alt="" loading="lazy" decoding="async" />}
    </div>
  </div>
);
