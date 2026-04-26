import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App', () => {
  it('renders the generator workspace', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /generate campaign-ready star worlds/i })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /seed/i })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /campaign style/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /reroll/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^copy$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /export/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/system summary/i)).toBeInTheDocument();
    expect(screen.getByText(/system visualizer/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/animated solar system orbital simulation/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/orbital zone legend/i)).toBeInTheDocument();
    expect(screen.getByText(/temperate/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/isolated view of .+ and major moons/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /pause/i })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /labels/i })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /zones/i })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /list details/i })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /focus main world/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/body filters/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /rocky/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /giants/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /previous/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /next/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /copy body/i })).toBeInTheDocument();
    expect(screen.getAllByText(/class/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/period/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/body details/i)).toBeInTheDocument();
    expect(screen.getByText(/gravity/i)).toBeInTheDocument();
    expect(screen.getByText(/surface/i)).toBeInTheDocument();
    expect(screen.getAllByText(/hazard/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/major moons/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/main orbit/i)).toBeInTheDocument();
    expect(screen.getByText(/outer edge/i)).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /construction details/i })).toBeInTheDocument();
    expect(screen.queryByText(/gas pattern/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/primary mass/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/snow line/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/orbit slots/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/blackbody/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/orbit shape/i)).not.toBeInTheDocument();
    expect(screen.getAllByText(/notable sites/i).length).toBeGreaterThan(0);
    expect(screen.getAllByLabelText(/select notable site .+ in visualizer/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Earth \([\d,]+ km\)/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/orbital zone/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/travel hazard/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/habitability/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/resources/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/situation/i)).toBeInTheDocument();
    expect(screen.getByText(/factions:/i)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /source backbone/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/verify exact table rows/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: /reference notes/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /review notes/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /design sequence/i })).not.toBeInTheDocument();

    expect(screen.getByText(/compact orbit list/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('checkbox', { name: /list details/i }));

    expect(screen.getByText(/showing gravity, moon counts, and hazard hints/i)).toBeInTheDocument();
    expect(screen.getAllByText(/gravity [\d.]+ g/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/moons \/ \d+ major/i).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('checkbox', { name: /construction details/i }));

    expect(screen.getAllByRole('heading', { name: /construction details/i }).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(/gas pattern/i)).toBeInTheDocument();
    expect(screen.getByText(/primary mass/i)).toBeInTheDocument();
    expect(screen.getByText(/snow line/i)).toBeInTheDocument();
    expect(screen.getByText(/orbit slots/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/body construction details/i)).toBeInTheDocument();
    expect(screen.getByText(/blackbody/i)).toBeInTheDocument();
    expect(screen.getAllByText(/volcanism/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/tectonics/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/satellites/i)).toBeInTheDocument();
    expect(screen.getByText(/orbit shape/i)).toBeInTheDocument();
    expect(screen.getAllByText(/rotation/i).length).toBeGreaterThan(0);

    const siteButtons = screen.getAllByLabelText(/select notable site .+ in visualizer/i);
    fireEvent.click(siteButtons[0]);

    expect(siteButtons[0]).toHaveAttribute('aria-pressed', 'true');
  });
});
