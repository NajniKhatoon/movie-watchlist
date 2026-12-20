import { addCategory, getCategories, readRenames, removeCategory, renameCategory } from './categories';

describe('categories', () => {
  beforeEach(() => localStorage.clear());

  it('adds a new category and lists it', () => {
    expect(addCategory('  Film   Noir ')).toBeNull();
    expect(getCategories()).toContain('Film Noir');
  });

  it('rejects empty, duplicate and too-long names', () => {
    expect(addCategory('  ')).toBeTruthy();
    expect(addCategory('drama')).toBeTruthy();
    expect(addCategory('x'.repeat(31))).toBeTruthy();
  });

  it('deletes any category, including a built-in one', () => {
    removeCategory('Drama');
    expect(getCategories()).not.toContain('Drama');
  });

  it('renames a category and remembers the change for films', () => {
    expect(renameCategory('Sci-Fi', 'Science Fiction')).toBeNull();
    expect(getCategories()).toContain('Science Fiction');
    expect(getCategories()).not.toContain('Sci-Fi');
    expect(readRenames()).toEqual({ 'Sci-Fi': 'Science Fiction' });
    expect(renameCategory('Science Fiction', 'Drama')).toBeTruthy();
  });
});
