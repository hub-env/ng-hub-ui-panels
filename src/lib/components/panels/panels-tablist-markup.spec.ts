import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { HubPanelComponent } from '../panel/panel.component';
import { HubPanelsComponent } from './panels.component';

/**
 * A tablist owns tabs and nothing else.
 *
 * Each tab sits in an `<li>`, and an `<li>` between the `tablist` and its `tab` buttons is a
 * `listitem` the role does not allow there: assistive technology reads the tablist as broken.
 * The wrapper stays for layout and gives its role up.
 */
@Component({
	standalone: true,
	imports: [HubPanelsComponent, HubPanelComponent],
	template: `
		<hub-panels type="tabs">
			<hub-panel heading="One" value="one">Uno</hub-panel>
			<hub-panel heading="Two" value="two" removable>Dos</hub-panel>
		</hub-panels>
	`
})
class HostComponent {}

describe('panels tablist markup', () => {
	it('gives up the list item role on every tab wrapper', async () => {
		await TestBed.configureTestingModule({ imports: [HostComponent], providers: [provideRouter([])] }).compileComponents();
		const fixture = TestBed.createComponent(HostComponent);
		fixture.detectChanges();
		await fixture.whenStable();
		fixture.detectChanges();

		const wrappers = fixture.nativeElement.querySelectorAll('[role="tablist"] > li') as NodeListOf<HTMLElement>;

		expect(wrappers.length).toBe(2);
		wrappers.forEach((li) => expect(li.getAttribute('role')).toBe('presentation'));
	});
});
