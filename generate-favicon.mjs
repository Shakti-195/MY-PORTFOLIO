
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { DiSublime } from 'react-icons/di';
import fs from 'node:fs';

const svg = renderToStaticMarkup(
  React.createElement(DiSublime, {
    color: '#FF9800',
    size: 64
  })
);

fs.writeFileSync('public/favicon.svg', svg);

console.log('Sublime favicon generated!');
