import { ElementRef } from '@angular/core';
import { AutoCompleteDirective } from './auto-complete.directive';

describe('AutoCompleteDirective', () => {
  it('should create an instance', () => {
    const directive = new AutoCompleteDirective(new ElementRef(document.createElement('div')));
    expect(directive).toBeTruthy();
  });
});
