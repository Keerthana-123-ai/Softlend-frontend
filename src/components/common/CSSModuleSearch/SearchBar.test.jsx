import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SearchBar from './SearchBar';
import { vi } from 'vitest';

const items = [
  { factor: 'Credit utilisation', action: 'Pay down card', current_value: '87%', ideal_value: 'below 30%', estimated_score_gain: 35 },
  { factor: 'Missed EMI', action: 'Clear overdue', current_value: '2 missed in 2023', ideal_value: '0 missed', estimated_score_gain: 25 },
];

describe('CSSModule SearchBar', () => {
  it('renders input and buttons', () => {
    render(<SearchBar items={items} onSelect={() => {}} />);
    expect(screen.getByPlaceholderText(/Search factors or actions/i)).toBeInTheDocument();
    expect(screen.getByText(/^Search$/i)).toBeInTheDocument();
  });

  it('shows suggestions and allows keyboard navigation and select', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(<SearchBar items={items} onSelect={onSelect} />);

    const input = screen.getByPlaceholderText(/Search factors or actions/i);
    await user.type(input, 'credit');

    // suggestions appear (debounced) - advance timers
    await new Promise((r) => setTimeout(r, 300));

    const opt = screen.getByText(/Credit utilisation/i);
    expect(opt).toBeInTheDocument();

    // keyboard nav
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(onSelect).toHaveBeenCalled();
  });
});
