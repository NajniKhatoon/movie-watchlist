import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import MovieForm from './MovieForm';

describe('MovieForm', () => {
  it('disables submit until the form is valid', async () => {
    const user = userEvent.setup();
    render(<MovieForm submitLabel="Add movie" onSubmit={vi.fn().mockResolvedValue(undefined)} />);
    const submit = screen.getByRole('button', { name: 'Add movie' });
    expect(submit).toBeDisabled();

    await user.type(screen.getByLabelText('Title'), 'Arrival');
    await user.type(screen.getByLabelText('Year'), '2016');
    await user.type(screen.getByLabelText('Runtime (minutes)'), '116');
    await user.selectOptions(screen.getByLabelText('Genre'), 'Sci-Fi');
    expect(submit).toBeEnabled();
  });

  it('shows an inline error after leaving an empty required field', async () => {
    const user = userEvent.setup();
    render(<MovieForm submitLabel="Add movie" onSubmit={vi.fn().mockResolvedValue(undefined)} />);
    await user.click(screen.getByLabelText('Title'));
    await user.tab();
    expect(screen.getByText('Enter a title.')).toBeInTheDocument();
    expect(screen.getByLabelText('Title')).toHaveAttribute('aria-invalid', 'true');
  });

  it('submits typed values', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<MovieForm submitLabel="Add movie" onSubmit={onSubmit} />);
    await user.type(screen.getByLabelText('Title'), 'Arrival');
    await user.type(screen.getByLabelText('Year'), '2016');
    await user.type(screen.getByLabelText('Runtime (minutes)'), '116');
    await user.selectOptions(screen.getByLabelText('Genre'), 'Sci-Fi');
    await user.click(screen.getByRole('button', { name: 'Add movie' }));
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ title: 'Arrival', year: 2016, runtimeMinutes: 116 }));
  });
});
