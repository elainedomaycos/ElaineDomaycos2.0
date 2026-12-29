import { useState, type CSSProperties, type KeyboardEvent } from 'react';
import { usePortfolio } from '../context/PortfolioContext';

const PIC_POSITIONS = [
  { x: '5%', y: '-72px', r: '-10deg' },
  { x: '29%', y: '-105px', r: '1deg' },
  { x: '53%', y: '-68px', r: '10deg' },
];

export function FolderFan() {
  const { folderFan } = usePortfolio();
  const [isOpen, setIsOpen] = useState(false);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setIsOpen((prev) => !prev);
    }
  };

  return (
    <div
      className={`folders ${isOpen ? 'on' : ''}`}
      tabIndex={0}
      role="button"
      aria-pressed={isOpen}
      aria-label="Preview my projects"
      onClick={() => setIsOpen((prev) => !prev)}
      onKeyDown={handleKeyDown}
    >
      {folderFan.map((folder, folderIdx) => (
        <span
          key={folder.year}
          className="folder"
          style={
            {
              '--c': folder.backColor,
              '--f': folder.frontColor,
              '--t': folder.textColor,
            } as CSSProperties
          }
        >
          <span className="back" />
          {folder.pics.map((pic, idx) => {
            const pos = PIC_POSITIONS[idx] ?? PIC_POSITIONS[0];
            return (
              <span
                key={pic.name}
                className="pic"
                style={
                  {
                    '--x': pos.x,
                    '--y': folderIdx === 1 && idx === 1 ? '-90px' : pos.y,
                    '--r': pos.r,
                    backgroundImage: pic.image ? `url('${pic.image}')` : undefined,
                  } as CSSProperties
                }
              >
                {pic.image ? '' : pic.name}
              </span>
            );
          })}
          <span className="front">
            <b>{folder.year}</b>
            Projects
          </span>
        </span>
      ))}
    </div>
  );
}
