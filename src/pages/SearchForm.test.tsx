import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SearchForm } from './SearchForm';

describe('SearchForm', () => {
  it('передаёт обрезанное значение при отправке формы', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<SearchForm search="" onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText(/search characters/iu), '  Rick  ');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(onSubmit).toHaveBeenCalledWith('Rick');
  });

  it('передаёт пустую строку, если поле пустое', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<SearchForm search="" onSubmit={onSubmit} />);

    await user.click(screen.getByRole('button', { name: /search/iu }));
    expect(onSubmit).toHaveBeenCalledWith('');
  });
});
