import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import type { HubPanelsHeadingLevel } from '../../models/panels.types';
import { HubPanelsConfig } from '../../services/panels-config.service';
import { HubPanelComponent } from '../panel/panel.component';
import { HubPanelsComponent } from './panels.component';

@Component({
	imports: [HubPanelsComponent, HubPanelComponent],
	template: `
		<hub-panels type="accordion">
			<hub-panel heading="Inherited">Uno</hub-panel>
		</hub-panels>
		<hub-panels type="accordion" [headingLevel]="level()">
			<hub-panel heading="Own">Dos</hub-panel>
		</hub-panels>
	`
})
class HostComponent {
	readonly level = signal<HubPanelsHeadingLevel>(4);
}

describe('HubPanelsComponent accordion heading level', () => {
	async function setup(providers: unknown[] = []): Promise<ComponentFixture<HostComponent>> {
		TestBed.configureTestingModule({ imports: [HostComponent], providers: [provideRouter([]), ...providers] as never[] });
		const fixture = TestBed.createComponent(HostComponent);
		fixture.detectChanges();
		await fixture.whenStable();
		fixture.detectChanges();
		return fixture;
	}

	const levels = (fixture: ComponentFixture<HostComponent>) =>
		[...fixture.nativeElement.querySelectorAll('h2.hub-panels__accordion-header')].map((el: Element) =>
			el.getAttribute('aria-level')
		);

	it('leaves the native h2 alone when nobody sets a level, and follows the input', async () => {
		const fixture = await setup();
		expect(levels(fixture)).toEqual([null, '4']);

		fixture.componentInstance.level.set(5);
		fixture.detectChanges();
		expect(levels(fixture)).toEqual([null, '5']);
	});

	it('takes the application default, and the input over it', async () => {
		const useValue = { ...new HubPanelsConfig(), headingLevel: 3 };

		expect(levels(await setup([{ provide: HubPanelsConfig, useValue }]))).toEqual(['3', '4']);
	});
});
