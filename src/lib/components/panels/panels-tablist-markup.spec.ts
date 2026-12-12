import { Component, signal } from '@angular/core';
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

/** A strip with one tab is navigation that leads nowhere, so it is left out. */
@Component({
	standalone: true,
	imports: [HubPanelsComponent, HubPanelComponent],
	template: `
		<hub-panels [type]="type">
			@if (showSecond()) {
				<hub-panel heading="Two" value="two">Dos</hub-panel>
			}
			<hub-panel heading="One" value="one" [removable]="removable">Uno</hub-panel>
		</hub-panels>
	`
})
class SingleTabHostComponent {
	type: 'tabs' | 'pills' | 'accordion' = 'tabs';
	showSecond = signal(false);
	removable = false;
}

describe('panels with a single tab', () => {
	async function render(configure: (host: SingleTabHostComponent) => void = () => {}) {
		await TestBed.configureTestingModule({
			imports: [SingleTabHostComponent],
			providers: [provideRouter([])]
		}).compileComponents();
		const fixture = TestBed.createComponent(SingleTabHostComponent);
		configure(fixture.componentInstance);
		fixture.detectChanges();
		await fixture.whenStable();
		fixture.detectChanges();
		return fixture;
	}

	it('renders no strip and keeps the content without dangling ARIA', async () => {
		const fixture = await render();
		const root = fixture.nativeElement as HTMLElement;
		const pane = root.querySelector('hub-panel') as HTMLElement;

		expect(root.querySelector('.hub-panels__header')).toBeNull();
		expect(root.querySelector('.hub-panels__nav')).toBeNull();
		expect(pane.textContent).toContain('Uno');
		expect(pane.hasAttribute('role')).toBe(false);
		expect(pane.hasAttribute('aria-labelledby')).toBe(false);
	});

	it('does the same for pills', async () => {
		const fixture = await render((host) => (host.type = 'pills'));

		expect(fixture.nativeElement.querySelector('.hub-panels__nav')).toBeNull();
	});

	it('keeps the strip when the only panel is removable', async () => {
		const fixture = await render((host) => (host.removable = true));

		expect(fixture.nativeElement.querySelectorAll('.hub-panels__nav-link').length).toBe(1);
		expect(fixture.nativeElement.querySelector('hub-panel').getAttribute('role')).toBe('tabpanel');
	});

	it('brings the strip back when a second panel appears', async () => {
		const fixture = await render();
		fixture.componentInstance.showSecond.set(true);
		fixture.detectChanges();
		await fixture.whenStable();
		fixture.detectChanges();

		expect(fixture.nativeElement.querySelectorAll('.hub-panels__nav-link').length).toBe(2);
		expect(fixture.nativeElement.querySelector('hub-panel').getAttribute('role')).toBe('tabpanel');
	});

	it('leaves the accordion view alone', async () => {
		const fixture = await render((host) => (host.type = 'accordion'));

		expect(fixture.nativeElement.querySelectorAll('.hub-panels__accordion-btn').length).toBe(1);
	});
});
