import { ElementRef } from '@angular/core';
import { DatePickerDirective } from './date-picker.directive';

describe('DatePickerDirective', () => {
  it('should create an instance', () => {
    const directive = new DatePickerDirective(new ElementRef(document.createElement('div')));
    expect(directive).toBeTruthy();
  });
});
