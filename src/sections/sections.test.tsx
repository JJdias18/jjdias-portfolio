import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { About } from './About';
import { Contact } from './Contact';
import { Hero } from './Hero';
import { SelectedWork } from './SelectedWork';
import { getContent } from '@/content';
import { renderWithProviders } from '@/test/render';

const en = getContent('en');

describe('Hero', () => {
  it('links to the projects and opens social profiles safely in a new tab', () => {
    renderWithProviders(<Hero id="intro" index={0} />);
    expect(screen.getByRole('link', { name: 'View projects' })).toHaveAttribute('href', '/#work');

    const github = screen.getByRole('link', { name: /github\s*\(opens in a new tab\)/i });
    expect(github).toHaveAttribute('target', '_blank');
    expect(github).toHaveAttribute('rel', 'noreferrer');
    expect(screen.getByRole('link', { name: /linkedin/i })).toHaveAttribute('target', '_blank');
  });
});

describe('SelectedWork', () => {
  it('indexes every project with an anchor', () => {
    renderWithProviders(<SelectedWork id="work" index={1} />);
    const index = screen.getByRole('navigation', { name: /selected work/i });
    const links = within(index).getAllByRole('link');
    expect(links).toHaveLength(en.projects.length);
    expect(links[0]).toHaveAttribute('href', `/#project-${en.projects[0]?.slug ?? ''}`);
  });

  it('renders one article per project, alternating sides', () => {
    renderWithProviders(<SelectedWork id="work" index={1} />);
    const articles = screen.getAllByRole('article');
    expect(articles).toHaveLength(en.projects.length);
    expect(articles.map((article) => article.dataset.side)).toEqual([
      'left',
      'right',
      'left',
      'right',
    ]);
  });

  it('links each project to its case page with a unique accessible name', () => {
    renderWithProviders(<SelectedWork id="work" index={1} />);
    const caseLink = screen.getByRole('link', { name: 'View case: UPark' });
    expect(caseLink).toHaveAttribute('href', '/project/upark');
  });

  it('describes screenshots and diagrams for assistive technology', () => {
    renderWithProviders(<SelectedWork id="work" index={1} />);
    expect(screen.getByAltText(/one bar per riasec interest type/i)).toBeInTheDocument();
    expect(screen.getAllByRole('img', { name: /brewery management system/i })).toHaveLength(3);
  });
});

describe('About', () => {
  it('renders the bio highlights, timeline and tools', () => {
    renderWithProviders(<About id="about" index={2} />);
    expect(screen.getByText('software that can be verified').tagName).toBe('MARK');
    expect(screen.getByText('ULACIT')).toBeInTheDocument();
    // Once as a tool chip and once as a card in the stack crown.
    expect(screen.getAllByText('PostgreSQL')).toHaveLength(2);
    expect(screen.getByAltText(en.about.portraitAlt)).toBeInTheDocument();
  });

  it('gives screen readers the full list of build words', () => {
    renderWithProviders(<About id="about" index={2} />);
    expect(screen.getByText(en.about.buildWords.join(', '))).toBeInTheDocument();
  });
});

describe('Contact', () => {
  it('labels every field and sets autocomplete hints', () => {
    renderWithProviders(<Contact id="contact" index={3} />);
    expect(screen.getByLabelText('Name')).toHaveAttribute('autocomplete', 'name');
    expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email');
    expect(screen.getByLabelText('Message')).toBeRequired();
    expect(screen.getByRole('button', { name: 'Send message' })).toHaveAttribute('type', 'submit');
  });

  it('shows the public contact email', () => {
    renderWithProviders(<Contact id="contact" index={3} />);
    expect(screen.getByRole('link', { name: 'contacto@joaquindias.com' })).toHaveAttribute(
      'href',
      'mailto:contacto@joaquindias.com',
    );
  });

  it('accents the final question mark in Spanish too', () => {
    renderWithProviders(<Contact id="contact" index={3} />, { locale: 'es' });
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      '¿Tienes un puesto o un proyecto en mente?',
    );
  });
});
