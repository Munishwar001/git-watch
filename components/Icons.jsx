export const Icon = ({ n, style }) => (
  <svg className="i" style={style}><use href={`#${n}`} /></svg>
);

export function Sprite() {
  return (
    <svg className="sprite" aria-hidden="true"><defs>
      <symbol id="layers" viewBox="0 0 24 24"><path d="M12 3 3 8l9 5 9-5-9-5Z" /><path d="M3 12.5l9 5 9-5M3 17l9 5 9-5" /></symbol>
      <symbol id="home" viewBox="0 0 24 24"><path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z" /></symbol>
      <symbol id="flow" viewBox="0 0 24 24"><path d="M4 4h6v6H4zM14 14h6v6h-6zM10 7h3a3 3 0 0 1 3 3v4" /></symbol>
      <symbol id="key" viewBox="0 0 24 24"><circle cx="15" cy="9" r="4" /><path d="M12 12 4 20M7 17l2 2" /></symbol>
      <symbol id="tpl" viewBox="0 0 24 24"><path d="M4 4h16v6H4zM4 14h7v6H4zM15 14h5v6h-5z" /></symbol>
      <symbol id="chat" viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z" /></symbol>
      <symbol id="bell" viewBox="0 0 24 24"><path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4" /></symbol>
      <symbol id="search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6" /><path d="m20 20-4-4" /></symbol>
      <symbol id="collapse" viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="14" /><path d="M9 5v14" /></symbol>
      <symbol id="brief" viewBox="0 0 24 24"><path d="M3 8h18v12H3zM9 8V5h6v3M3 13h18" /></symbol>
      <symbol id="back" viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6" /></symbol>
      <symbol id="undo" viewBox="0 0 24 24"><path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" /></symbol>
      <symbol id="redo" viewBox="0 0 24 24"><path d="m15 14 5-5-5-5M20 9H10a6 6 0 0 0 0 12h3" /></symbol>
      <symbol id="spark" viewBox="0 0 24 24"><path d="m12 3 2 6 6 2-6 2-2 6-2-6-6-2 6-2z" /></symbol>
      <symbol id="sync" viewBox="0 0 24 24"><path d="M20 12a8 8 0 0 1-14 5M4 12a8 8 0 0 1 14-5M18 3v4h-4M6 21v-4h4" /></symbol>
      <symbol id="bolt" viewBox="0 0 24 24"><path d="m13 3-8 11h6l-1 7 8-11h-6z" /></symbol>
      <symbol id="x" viewBox="0 0 24 24"><path d="m8 8 8 8M16 8l-8 8" /></symbol>
      <symbol id="edit" viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" /></symbol>
      <symbol id="chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" /></symbol>
    </defs></svg>
  );
}
