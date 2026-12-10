import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';

type MonthlyFee = {
    label: string;
    amount: number;
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Reports', href: '/reports' },
];

const peso = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 2,
});

export default function ReportsIndex({ monthlyFees }: { monthlyFees: MonthlyFee[] }) {
    const max = Math.max(...monthlyFees.map((month) => month.amount), 1);
    const points = monthlyFees.map((month, index) => ({
        x: 36 + (348 * index) / Math.max(monthlyFees.length - 1, 1),
        y: 120 - (month.amount / max) * 92,
    }));

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Reports" />
            <main className="space-y-6 p-4 md:p-7">
                <header>
                    <h1 className="text-2xl font-semibold">Reports</h1>
                    <p className="mt-1 text-sm text-muted-foreground">Monthly berthing fees for the latest four calendar months.</p>
                </header>

                <section className="overflow-hidden rounded-lg border bg-background">
                    <div className="border-b px-4 py-3">
                        <h2 className="font-semibold">Monthly Berthing Fees</h2>
                        <p className="mt-1 text-xs text-muted-foreground">Fees are grouped by vessel arrival month.</p>
                    </div>

                    <div className="p-4">
                        <svg viewBox="0 0 420 150" className="h-56 w-full" role="img" aria-label="Monthly berthing fees chart">
                            {[0, 1, 2, 3].map((lineIndex) => {
                                const y = 28 + (92 * lineIndex) / 3;
                                return <line key={lineIndex} x1="36" x2="384" y1={y} y2={y} stroke="#eef1f4" strokeWidth="1" />;
                            })}
                            <polyline
                                points={points.map((point) => `${point.x},${point.y}`).join(' ')}
                                fill="none"
                                stroke="#2e86c5"
                                strokeWidth="3"
                                strokeLinejoin="round"
                            />
                            {points.map((point, index) => (
                                <g key={monthlyFees[index].label}>
                                    <circle cx={point.x} cy={point.y} r="5" fill="#2e86c5">
                                        <title>{`${monthlyFees[index].label}: ${peso.format(monthlyFees[index].amount)}`}</title>
                                    </circle>
                                    <text x={point.x} y="142" textAnchor="middle" fill="#667085" fontSize="10">
                                        {monthlyFees[index].label}
                                    </text>
                                </g>
                            ))}
                        </svg>

                        <div className="mt-4 overflow-x-auto rounded-md border">
                            <table className="w-full min-w-[400px] text-left text-sm">
                                <thead className="border-b bg-muted/50 text-xs uppercase text-muted-foreground">
                                    <tr>
                                        <th className="px-4 py-3">Month</th>
                                        <th className="px-4 py-3 text-right">Berthing fees</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {monthlyFees.map((month) => (
                                        <tr key={month.label}>
                                            <td className="px-4 py-3">{month.label}</td>
                                            <td className="px-4 py-3 text-right font-medium tabular-nums">{peso.format(month.amount)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>
            </main>
        </AppLayout>
    );
}
