interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export default function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <div className="field">
      <label htmlFor="search">Search title or director</label>
      <input id="search" type="search" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
