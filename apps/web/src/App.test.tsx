import { render, screen } from '@testing-library/react';

import { App } from './App';

describe('App', () => {
  it('renders the default title', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('tw-ts-template');
  });

  it('renders a custom title', () => {
    render(<App title="My Project" />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('My Project');
  });
});
