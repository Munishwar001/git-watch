// Scrolling strip: things git-watch is about (GitHub profile life), each with a simple glyph.
const ITEMS = [
  ['README', <path key="a" d="M3 4h7a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H3zM21 4h-7a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h7z" />],
  ['Profile views', <g key="a"><path fillRule="evenodd" d="M12 5C6 5 2 12 2 12s4 7 10 7 10-7 10-7-4-7-10-7zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8z" /><circle cx="12" cy="12" r="2" /></g>],
  ['Stars', <path key="a" d="m12 2 3 7 7.5.6-5.7 4.9 1.8 7.4L12 17.9 5.4 21.9l1.8-7.4L1.5 9.6 9 9z" />],
  ['Commits', <g key="a"><path d="M2 11h6v2H2zM16 11h6v2h-6z" /><path fillRule="evenodd" d="M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12zm0 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z" /></g>],
  ['Pull requests', <path key="a" fillRule="evenodd" d="M6 2a3 3 0 0 0-1 5.8v8.4A3 3 0 1 0 7 16V7.8A3 3 0 0 0 6 2zm12 11.2V9a4 4 0 0 0-4-4h-2V2l-4 4 4 4V7h2a2 2 0 0 1 2 2v4.2a3 3 0 1 0 2 0zM6 19.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2z" />],
  ['Open source', <path key="a" transform="translate(2 2) scale(1.25)" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.71 1.22 1.87.87 2.33.66.07-.52.28-.87.5-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" />],
];

export default function Logos() {
  // Two identical sets so the -50% translate loops seamlessly.
  return (
    <div className="logos"><div className="track">
      {[0, 1].map((n) => (
        <div className="set" key={n} aria-hidden={n === 1}>
          {ITEMS.map(([name, glyph]) => (
            <span className="wm" key={name}><svg viewBox="0 0 24 24">{glyph}</svg>{name}</span>
          ))}
        </div>
      ))}
    </div></div>
  );
}
