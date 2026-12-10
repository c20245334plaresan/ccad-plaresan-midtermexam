import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { type FormEvent } from 'react';

type Payment = {
    id: number;
    payment_status: 'Pending' | 'Paid' | 'Unpaid';
    amount_paid: string;
    paid_at: string | null;
    created_at: string;
    vessel_docking: {
        arrival_time: string;
        departure_time: string | null;
        total_berth_fee: string;
        estimated_total_berth_fee?: number;
        vessel: {
            vessel_name: string;
            vessel_imo_number: string;
        };
        berth_rate: {
            hourly_berth_rate: string;
        };
    };
};

type Paginator<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    links: { url: string | null; label: string; active: boolean }[];
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Payments', href: '/payments' },
];

const money = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
});

export default function PaymentsIndex({
    payments,
    success,
}: {
    payments: Paginator<Payment>;
    success: string | null;
}) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Payments" />
            <main className="space-y-6 p-4 md:p-7">
                <header>
                    <h1 className="text-2xl font-semibold">Payments</h1>
                    <p className="mt-1 text-sm text-muted-foreground">Review docking fees and record full or partial payments received.</p>
                </header>

                {success && (
                    <p role="status" className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                        {success}
                    </p>
                )}

                <section className="overflow-x-auto rounded-lg border bg-background">
                    <table className="w-full min-w-[1200px] text-left text-sm">
                        <thead className="border-b bg-muted/50 text-xs uppercase text-muted-foreground">
                            <tr>
                                <th className="px-4 py-3">Vessel</th>
                                <th className="px-4 py-3">IMO number</th>
                                <th className="px-4 py-3">Arrival</th>
                                <th className="px-4 py-3 text-right">Hourly pay</th>
                                <th className="px-4 py-3 text-right">Docking fee</th>
                                <th className="px-4 py-3 text-right">Amount paid</th>
                                <th className="px-4 py-3 text-right">Remaining</th>
                                <th className="px-4 py-3">Paid at</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Receive</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {payments.data.map((payment) => <PaymentRow key={payment.id} payment={payment} />)}
                        </tbody>
                    </table>
                    {!payments.data.length && <p className="p-8 text-center text-sm text-muted-foreground">No payments found.</p>}
                </section>

                <nav className="flex flex-wrap items-center justify-between gap-3 text-sm" aria-label="Pagination">
                    <span className="text-muted-foreground">
                        Page {payments.current_page} of {payments.last_page}
                    </span>
                    <div className="flex gap-1">
                        {payments.links.map((link, index) =>
                            link.url ? (
                                <Link
                                    key={index}
                                    href={link.url}
                                    className={`rounded border px-3 py-1.5 ${link.active ? 'bg-teal-800 text-white' : 'hover:bg-muted'}`}
                                    aria-current={link.active ? 'page' : undefined}
                                >
                                    {link.label.replace('&laquo;', '‹').replace('&raquo;', '›')}
                                </Link>
                            ) : (
                                <span key={index} className="rounded border px-3 py-1.5 text-muted-foreground">
                                    {link.label.replace('&laquo;', '‹').replace('&raquo;', '›')}
                                </span>
                            ),
                        )}
                    </div>
                </nav>
            </main>
        </AppLayout>
    );
}

function PaymentRow({ payment }: { payment: Payment }) {
    const finalized = payment.vessel_docking.departure_time !== null;
    const fee = finalized
        ? Number(payment.vessel_docking.total_berth_fee)
        : payment.vessel_docking.estimated_total_berth_fee;
    const paid = Number(payment.amount_paid);
    const remaining = finalized && fee !== undefined ? Math.max(0, fee - paid) : null;
    const { data, setData, post, processing, errors } = useForm({
        amount: (remaining ?? 0).toFixed(2),
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const receivedInCents = Math.round(Number(data.amount) * 100);
        const remainingInCents = Math.max(0, Math.round((remaining ?? 0) * 100) - receivedInCents);

        post(`/payments/${payment.id}/receive`, {
            onSuccess: () => setData('amount', (remainingInCents / 100).toFixed(2)),
        });
    };

    return (
        <tr>
            <td className="px-4 py-3 font-medium">{payment.vessel_docking.vessel.vessel_name}</td>
            <td className="px-4 py-3">IMO {payment.vessel_docking.vessel.vessel_imo_number}</td>
            <td className="px-4 py-3">{new Date(payment.vessel_docking.arrival_time).toLocaleString()}</td>
            <td className="px-4 py-3 text-right tabular-nums">
                {money.format(Number(payment.vessel_docking.berth_rate.hourly_berth_rate))} / hour
            </td>
            <td className="px-4 py-3 text-right tabular-nums">
                {fee === undefined ? '—' : money.format(fee)}
                {!finalized && <span className="ml-1 text-xs text-muted-foreground">Est.</span>}
            </td>
            <td className="px-4 py-3 text-right tabular-nums">{money.format(paid)}</td>
            <td className="px-4 py-3 text-right tabular-nums">
                {remaining === null ? 'Not final' : money.format(remaining)}
            </td>
            <td className="px-4 py-3">{payment.paid_at ? new Date(payment.paid_at).toLocaleString() : '—'}</td>
            <td className="px-4 py-3"><PaymentStatus status={payment.payment_status} /></td>
            <td className="px-4 py-3">
                {!finalized ? (
                    <span className="text-xs text-muted-foreground">Awaiting departure</span>
                ) : remaining === null || remaining <= 0 ? (
                    <span className="text-xs text-muted-foreground">Settled</span>
                ) : (
                    <form onSubmit={submit} className="flex items-start gap-2">
                        <div>
                            <input
                                aria-label={`Amount received for ${payment.vessel_docking.vessel.vessel_name}`}
                                type="number"
                                min="0.01"
                                max={remaining.toFixed(2)}
                                step="0.01"
                                required
                                value={data.amount}
                                onChange={(event) => setData('amount', event.target.value)}
                                className="w-28 rounded-md border bg-background px-2 py-1.5"
                            />
                            {errors.amount && <p className="mt-1 max-w-40 text-xs text-red-600">{errors.amount}</p>}
                        </div>
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-md bg-teal-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
                        >
                            Receive
                        </button>
                    </form>
                )}
            </td>
        </tr>
    );
}

function PaymentStatus({ status }: { status: Payment['payment_status'] }) {
    const tone =
        status === 'Paid'
            ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
            : status === 'Pending'
              ? 'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
              : 'bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-300';

    return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>{status}</span>;
}
