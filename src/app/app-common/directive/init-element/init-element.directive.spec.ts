import { ElementRef } from '@angular/core';
import { InitElementDirective } from './init-element.directive';

describe('InitElementDirective', () => {
  it('should create an instance', () => {
    const directive = new InitElementDirective(new ElementRef(document.createElement('div')));
    expect(directive).toBeTruthy();
  });
});
