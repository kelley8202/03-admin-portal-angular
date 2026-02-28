import { Injectable } from '@angular/core';
import { interval, Observable } from 'rxjs';
import { map, scan, shareReplay, startWith } from 'rxjs/operators';

export interface DataPoint {
    label: string;
    value: number;
}

@Injectable({
    providedIn: 'root'
})
export class AnalyticsService {
    // Base values
    private initialUsers = 12405;
    private initialStreams = 3721;
    private initialRevenue = 84092;

    // Real-time streams
    public totalUsers$: Observable<number>;
    public activeStreams$: Observable<number>;
    public revenue$: Observable<number>;
    public liveChartData$: Observable<DataPoint[]>;

    constructor() {
        // Total users growing slowly
        this.totalUsers$ = interval(3500).pipe(
            scan((acc) => acc + Math.floor(Math.random() * 3), this.initialUsers),
            startWith(this.initialUsers),
            shareReplay(1)
        );

        // Active streams fluctuates up and down
        this.activeStreams$ = interval(2000).pipe(
            scan((acc) => {
                const change = Math.floor(Math.random() * 11) - 5; // -5 to +5
                return Math.max(0, acc + change);
            }, this.initialStreams),
            startWith(this.initialStreams),
            shareReplay(1)
        );

        // Revenue growing with occasional larger jumps
        this.revenue$ = interval(4000).pipe(
            scan((acc) => {
                const isBigSale = Math.random() > 0.8;
                const add = isBigSale ? Math.floor(Math.random() * 500) + 100 : Math.floor(Math.random() * 50) + 10;
                return acc + add;
            }, this.initialRevenue),
            startWith(this.initialRevenue),
            shareReplay(1)
        );

        // Live chart data for the last 15 ticks
        this.liveChartData$ = interval(1500).pipe(
            map(i => {
                const now = new Date();
                return {
                    label: now.getHours() + ':' + now.getMinutes() + ':' + now.getSeconds(),
                    value: Math.floor(Math.random() * 100) + 20
                };
            }),
            scan((acc: DataPoint[], curr: DataPoint) => {
                const newArr = [...acc, curr];
                if (newArr.length > 20) {
                    newArr.shift(); // Keep only last 20 points
                }
                return newArr;
            }, Array.from({ length: 20 }, (_, i) => ({ label: '', value: Math.floor(Math.random() * 100) + 20 }))),
            startWith(Array.from({ length: 20 }, (_, i) => ({ label: '', value: Math.floor(Math.random() * 100) + 20 }))),
            shareReplay(1)
        );
    }
}
