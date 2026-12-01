import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import { renderWithProviders } from '@/test/render';

describe('SiteHeader', () => {
  it('offers a skip link to the main content', () => {
    renderWithProviders(<SiteHeader />);
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main');
  });

  it('links to the sections, the resume and contact', () => {
    renderWithProviders(<SiteHeader />);
    expect(screen.getByRole('link', { name: 'Work' })).toHaveAttribute('href', '/#work');
    expect(screen.getByRole('link', { name: 'About' })).toHaveAttribute('href', '/#about');
    expect(screen.getByRole('link', { name: 'Resume' })).toHaveAttribute('href', '/resume');
    expect(screen.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '/#contact');
  });

  it('keeps the visible logo text in its accessible name', () => {
    renderWithProviders(<SiteHeader />);
    expect(screen.getByRole('link', { name: /^jj, josé joaquín dias$/i })).toHaveAttribute(
      'href',
      '/',
    );
  });

  it('translates the navigation', () => {
    renderWithProviders(<SiteHeader />, { locale: 'es' });
    expect(screen.getByRole('link', { name: 'Sobre mí' })).toBeInTheDocument();
  });
});

describe('SiteFooter', () => {
  it('renders the contact command with a mailto link', () => {
    renderWithProviders(<SiteFooter />);
    expect(screen.getByRole('link', { name: 'contacto@joaquindias.com' })).toHaveAttribute(
      'href',
      'mailto:contacto@joaquindias.com',
    );
  });
});
