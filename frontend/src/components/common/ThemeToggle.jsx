import { useTheme } from '../../context/ThemeContext';

export default function ThemeToggle({ showLabel = true }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <div className="theme-toggle-wrap">
      {showLabel && <i className="bi bi-sun" style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }} />}
      <button
        className={`toggle-pill ${isDark ? 'on' : ''}`}
        onClick={toggleTheme}
        aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
        aria-pressed={isDark}
      >
        <div className="toggle-thumb" />
      </button>
      {showLabel && <i className="bi bi-moon" style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }} />}
    </div>
  );
}
