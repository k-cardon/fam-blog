import { Caprasimo, Nunito } from 'next/font/google';

export const nunito = Nunito({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-nunito',
});

// Used for the site name and headings. It has a single weight.
export const caprasimo = Caprasimo({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-caprasimo',
});
