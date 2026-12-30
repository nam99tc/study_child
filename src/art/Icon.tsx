import icons from './icons.json';

const BODY = icons as Record<string, string>;

export function Icon({ name, className = '' }: { name: string; className?: string }) {
  return <svg className={`icon ${className}`} viewBox="0 0 32 32" aria-hidden="true" dangerouslySetInnerHTML={{ __html: BODY[name] ?? '' }} />;
}
/** An icon placed inside another drawing. */
export const At = ({ name, x, y, size }: { name: string; x: number; y: number; size: number }) => (
  <svg x={x} y={y} width={size} height={size} viewBox="0 0 32 32" dangerouslySetInnerHTML={{ __html: BODY[name] ?? '' }} />
);
