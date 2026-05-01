type Props = {
  className?: string;
  strong?: boolean;
  vertical?: boolean;
};

export function HairlineRule({ className = '', strong = false, vertical = false }: Props) {
  if (vertical) {
    return (
      <div
        aria-hidden
        className={className}
        style={{
          width: 1,
          background: strong ? 'var(--atelier-rule-strong)' : 'var(--atelier-rule)',
        }}
      />
    );
  }
  return (
    <hr
      className={className}
      style={{
        border: 0,
        borderTop: `1px solid ${strong ? 'var(--atelier-rule-strong)' : 'var(--atelier-rule)'}`,
        margin: 0,
      }}
    />
  );
}
