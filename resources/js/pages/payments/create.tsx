import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { type FormEvent } from 'react';

type Props = {
    vesselDocking: {
        id: number;
        arrival_time: string;
        departure_time: string | null;
        vessel: {
            vessel_name: string;
            vessel_imo_number: string;
        };
        berth_rate: {
            hourly_berth_rate: string;
        };
    };
    paymentId: number;
    totalFee: number;
    totalPaid: number;
    balance: number;
    success: string | null;
};

const money = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
});

export default function PaymentCreate({ vesselDocking, paymentId, totalFee, totalPaid, balance, success }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Vessel dockings', href: '/vessel-dockings' },
        { title: 'Claim payment', href: `/payments/${vesselDocking.id}/create` },
    ];
    const { data, setData, post, processing, errors } = useForm({
        amount: balance.toFixed(2),
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const receivedInCents = Math.round(Number(data.amount) * 100);
        const remainingInCents = Math.max(0, Math.round(balance * 100) - receivedInCents);

        post(`/payments/${paymentId}/receive`, {
            onSuccess: () => setData('amount', (remainingInCents / 100).toFixed(2)),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Claim Payment" />
            <main className="mx-auto w-full max-w-3xl space-y-6 p-4 md:p-7">
                <header>
                    <h1 className="text-2xl font-semibold">Claim Payment</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Record a full or partial payment for this vessel docking.
                    </p>
                </header>

                {success && (
                    <p role="status" className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                        {success}
                    </p>
                )}

                <section className="space-y-5 rounded-lg border bg-background p-5">
                    <div>
                        <h2 className="font-semibold">{vesselDocking.vessel.vessel_name}</h2>
                        <p className="text-sm text-muted-foreground">IMO {vesselDocking.vessel.vessel_imo_number}</p>
                    </div>

                    <dl className="grid gap-4 sm:grid-cols-4">
                        <div>
                            <dt className="text-sm text-muted-foreground">Hourly pay</dt>
                            <dd className="mt-1 font-semibold tabular-nums">
                                {money.format(Number(vesselDocking.berth_rate.hourly_berth_rate))} / hour
                            </dd>
                        </div>
                        <div>
                            <dt className="text-sm text-muted-foreground">Total docking fee</dt>
                            <dd className="mt-1 font-semibold tabular-nums">{money.format(totalFee)}</dd>
                        </div>
                        <div>
                            <dt className="text-sm text-muted-foreground">Amount paid</dt>
                            <dd className="mt-1 font-semibold tabular-nums">{money.format(totalPaid)}</dd>
                        </div>
                        <div>
                            <dt className="text-sm text-muted-foreground">Balance</dt>
                            <dd className="mt-1 font-semibold tabular-nums">{money.format(balance)}</dd>
                        </div>
                    </dl>

                    {vesselDocking.departure_time === null ? (
                        <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
                            Payment can be recorded after the vessel has departed.
                        </p>
                    ) : balance <= 0 ? (
                        <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                            This docking is fully paid.
                        </p>
                    ) : (
                        <form onSubmit={submit} className="space-y-4 border-t pt-4">
                            <div className="max-w-sm">
                                <label htmlFor="amount" className="mb-1.5 block text-sm font-medium">
                                    Amount received
                                </label>
                                <input
                                    id="amount"
                                    aria-label="Amount received"
                                    type="number"
                                    min="0.01"
                                    max={balance.toFixed(2)}
                                    step="0.01"
                                    required
                                    value={data.amount}
                                    onChange={(event) => setData('amount', event.target.value)}
                                    className="w-full rounded-md border bg-background px-3 py-2"
                                />
                                {errors.amount && <p className="mt-1 text-sm text-red-600">{errors.amount}</p>}
                            </div>
                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-md bg-green-600 px-4 py-2 font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                            >
                                {processing ? 'Recording...' : 'Claim Payment'}
                            </button>
                        </form>
                    )}
                </section>

                <Link href="/vessel-dockings" className="inline-flex text-sm font-medium text-teal-800 hover:underline">
                    Back to vessel dockings
                </Link>
            </main>
        </AppLayout>
    );
}
