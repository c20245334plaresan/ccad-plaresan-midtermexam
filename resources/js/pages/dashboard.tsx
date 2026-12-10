import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import {
    Anchor,
    BarChart3,
    CircleGauge,
    CreditCard,
    Ship,
    SquarePlus,
} from 'lucide-react';
import { type ReactNode } from 'react';

type DashboardProps = {
    stats: {
        vessels: number;
        availableBerths: number;
        occupiedBerths: number;
        activeDockings: number;
        amountToReceive: number;
        arrivalsToday: number;
    };
    recentDockings: {
        id: number;
        vesselId: number;
        vessel: string;
        berth: string;
        arrival: string;
        departure: string | null;
        fee: number;
    }[];
    berthSlots: {
        name: string;
        status: 'Available' | 'Occupied';
    }[];
    recentPayments: {
        id: number;
        vesselId: number | null;
        vessel: string;
        amount: number;
        status: 'Pending' | 'Paid' | 'Unpaid';
        date: string;
    }[];
};

const peso = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 2,
});

export default function Dashboard({
    stats,
    recentDockings,
    berthSlots,
    recentPayments,
}: DashboardProps) {
    const berthTotal = stats.availableBerths + stats.occupiedBerths;
    const occupiedPercent = berthTotal ? Math.round((stats.occupiedBerths / berthTotal) * 100) : 0;

    return (
        <AppLayout>
            <Head title="Dashboard" />

            <main className="min-h-screen bg-[#f4f7f9] p-3 text-[#1f2937]">
                <div className="mx-auto max-w-[1540px] space-y-3">
                    <header
                        className="relative isolate flex h-[118px] items-center overflow-hidden rounded-[5px] px-5 text-white shadow-sm"
                        style={{
                            backgroundImage:
                                "linear-gradient(90deg, rgba(28,77,117,.97) 0%, rgba(45,92,130,.82) 42%, rgba(21,54,78,.28) 100%), url('https://images.unsplash.com/photo-1494412651409-8963ce7935a7?auto=format&fit=crop&w=1600&q=85')",
                            backgroundSize: 'cover',
                            backgroundPosition: 'center 58%',
                        }}
                    >
                        <div>
                            <h1 className="text-[24px] font-bold leading-tight">
                                Port Maritime Vessel Docking &amp;
                                <br />
                                Berthing Fee System
                            </h1>
                            <p className="mt-1 text-[12px] font-medium text-white/80">Efficient. Transparent. Secure.</p>
                        </div>
                    </header>

                    <section className="grid grid-cols-2 gap-2.5 md:grid-cols-4" aria-label="Dashboard metrics">
                        <Metric
                            label="Total Dockings"
                            value={String(stats.activeDockings + stats.arrivalsToday)}
                            change="+12%"
                            tone="blue"
                            icon={<Anchor className="size-5" />}
                        />
                        <Metric
                            label="Available Berths"
                            value={String(stats.availableBerths)}
                            change="-6%"
                            tone="green"
                            icon={<Ship className="size-5" />}
                        />
                        <Metric
                            label="Active Dockings"
                            value={String(stats.activeDockings)}
                            change="+8%"
                            tone="orange"
                            icon={<CircleGauge className="size-5" />}
                        />
                        <Metric
                            label="To Receive"
                            value={peso.format(stats.amountToReceive)}
                            change="Completed unpaid docking fees"
                            tone="teal"
                            icon={<CreditCard className="size-5" />}
                        />
                    </section>

                    <section className="grid gap-3 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,.62fr)]">
                        <Panel>
                            <PanelHeader title="Recent Dockings" href="/vessel-dockings" />
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-[10px]">
                                    <thead className="bg-[#f8fafc] text-[9px] font-semibold text-[#5f6b7a]">
                                        <tr>
                                            <th className="w-8 px-2 py-2 text-center">#</th>
                                            <th className="px-2 py-2">Vessel Name</th>
                                            <th className="px-2 py-2">IMO Number</th>
                                            <th className="px-2 py-2">Berth Slot</th>
                                            <th className="px-2 py-2">Arrival</th>
                                            <th className="px-2 py-2">Departure</th>
                                            <th className="px-2 py-2 text-right">Fee</th>
                                            <th className="px-2 py-2 text-center">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recentDockings.length ? (
                                            recentDockings.slice(0, 5).map((docking, index) => (
                                                <tr key={docking.id} className="border-t border-[#edf1f4]">
                                                    <td className="px-2 py-2.5 text-center text-[#7a8593]">{index + 1}</td>
                                                    <td className="px-2 py-2.5 font-medium">
                                                        <Link
                                                            href={`/vessel-dockings?vessel_id=${docking.vesselId}`}
                                                            className="text-[#2d74cc] hover:underline"
                                                        >
                                                            {docking.vessel}
                                                        </Link>
                                                    </td>
                                                    <td className="px-2 py-2.5">N/A</td>
                                                    <td className="px-2 py-2.5">{docking.berth}</td>
                                                    <td className="px-2 py-2.5">{docking.arrival}</td>
                                                    <td className="px-2 py-2.5">{docking.departure ?? '-'}</td>
                                                    <td className="px-2 py-2.5 text-right font-medium">{peso.format(docking.fee)}</td>
                                                    <td className="px-2 py-2.5 text-center">
                                                        <StatusPill status={docking.departure ? 'Paid' : 'Docked'} />
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan={8} className="py-10 text-center text-[#8b97a5]">
                                                    No docking records
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </Panel>

                    </section>

                    <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(210px,.48fr)_minmax(260px,.58fr)_minmax(360px,1.2fr)]">
                        <Panel>
                            <PanelHeader title="Berth Slots Status" href="/berth-slots" />
                            <div className="space-y-1.5 px-3 pb-3">
                                {berthSlots.map((slot) => (
                                    <div key={slot.name} className="grid grid-cols-[18px_70px_1fr] items-center gap-1 text-[9px]">
                                        <span
                                            className="size-2 rounded-full"
                                            style={{ background: slot.status === 'Occupied' ? '#ef3e52' : '#23b26b' }}
                                        />
                                        <span className="font-medium">{slot.name}</span>
                                        <span className={slot.status === 'Occupied' ? 'font-semibold text-[#ef3e52]' : 'font-semibold text-[#23a66a]'}>
                                            {slot.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </Panel>

                        <Panel>
                            <PanelHeader title="Quick Actions" icon={<SquarePlus className="size-4 text-[#2563eb]" />} />
                            <div className="grid grid-cols-2 gap-2 px-3 pb-3">
                                <QuickAction href="/vessel-dockings/create" label="Register Docking" tone="blue" />
                                <QuickAction href="/payments" label="Record Payment" tone="green" />
                                <QuickAction href="/reports" label="View Reports" tone="purple" />
                                <QuickAction href="/berth-slots" label="Manage Berths" tone="orange" />
                            </div>
                        </Panel>

                        <Panel>
                            <PanelHeader title="Recent Payments" href="/payments" />
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-[10px]">
                                    <thead className="bg-[#f8fafc] text-[9px] font-semibold text-[#5f6b7a]">
                                        <tr>
                                            <th className="w-8 px-2 py-2 text-center">#</th>
                                            <th className="px-2 py-2">Vessel Name</th>
                                            <th className="px-2 py-2 text-right">Amount</th>
                                            <th className="px-2 py-2">Date</th>
                                            <th className="px-2 py-2 text-center">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recentPayments.map((payment, index) => (
                                            <tr key={payment.id} className="border-t border-[#edf1f4]">
                                                <td className="px-2 py-2.5 text-center text-[#7a8593]">{index + 1}</td>
                                                <td className="px-2 py-2.5 font-medium">
                                                    {payment.vesselId ? (
                                                        <Link
                                                            href={`/vessel-dockings?vessel_id=${payment.vesselId}`}
                                                            className="text-[#2d74cc] hover:underline"
                                                        >
                                                            {payment.vessel}
                                                        </Link>
                                                    ) : (
                                                        payment.vessel
                                                    )}
                                                </td>
                                                <td className="px-2 py-2.5 text-right font-medium">{peso.format(payment.amount)}</td>
                                                <td className="px-2 py-2.5">{payment.date}</td>
                                                <td className="px-2 py-2.5 text-center">
                                                    <StatusPill status={payment.status} />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </Panel>
                    </section>
                </div>
            </main>
        </AppLayout>
    );
}

function Panel({ children }: { children: ReactNode }) {
    return <section className="overflow-hidden rounded-[5px] border border-[#edf0f2] bg-white shadow-[0_1px_3px_rgba(31,41,55,.08)]">{children}</section>;
}

function PanelHeader({ title, href, icon }: { title: string; href?: string; icon?: ReactNode }) {
    return (
        <div className="flex h-[42px] items-center justify-between px-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#344b68]">
                {icon}
                {!icon && <span className="size-2 rounded-full bg-[#66b0c7]" />}
                {title}
            </div>
            {href && (
                <Link href={href} className="text-[9px] font-semibold text-[#2d74cc] hover:underline">
                    View All
                </Link>
            )}
        </div>
    );
}

function Metric({
    label,
    value,
    change,
    tone,
    icon,
}: {
    label: string;
    value: string;
    change: string;
    tone: 'blue' | 'green' | 'orange' | 'purple' | 'teal';
    icon: ReactNode;
}) {
    const tones = {
        blue: 'bg-[#1768bd]',
        green: 'bg-[#25a966]',
        orange: 'bg-[#f59d20]',
        purple: 'bg-[#736fe1]',
        teal: 'bg-[#27aa86]',
    };

    return (
        <article className={`flex h-[86px] items-center justify-between rounded-[5px] px-4 text-white ${tones[tone]} shadow-sm`}>
            <div>
                <p className="text-[24px] font-bold leading-none">{value}</p>
                <p className="mt-1.5 text-[10px] font-semibold">{label}</p>
                <p className="mt-1 text-[9px] text-white/90">{change}</p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-full bg-white/15">{icon}</div>
        </article>
    );
}

function StatusPill({ status }: { status: string }) {
    const paid = status === 'Paid';
    const pending = status === 'Pending' || status === 'Unpaid';

    return (
        <span
            className={`inline-flex min-w-[48px] justify-center rounded-[3px] px-2 py-1 text-[8px] font-bold ${
                paid
                    ? 'bg-[#a9e6bd] text-[#168151]'
                    : pending
                      ? 'bg-[#fce0b6] text-[#b56a10]'
                      : 'bg-[#dbeafe] text-[#2d66a7]'
            }`}
        >
            {status}
        </span>
    );
}

function QuickAction({
    href,
    label,
    tone,
}: {
    href: string;
    label: string;
    tone: 'blue' | 'green' | 'purple' | 'orange';
}) {
    const tones = {
        blue: 'bg-[#2f62c8]',
        green: 'bg-[#23a86a]',
        purple: 'bg-[#6d69d7]',
        orange: 'bg-[#f59d20]',
    };

    return (
        <Link href={href} className={`flex h-[50px] items-center justify-center rounded-[4px] text-center text-[9px] font-bold text-white ${tones[tone]} transition hover:brightness-105`}>
            {tone === 'blue' && <SquarePlus className="mr-1 size-3" />}
            {tone === 'green' && <CreditCard className="mr-1 size-3" />}
            {tone === 'purple' && <BarChart3 className="mr-1 size-3" />}
            {tone === 'orange' && <Anchor className="mr-1 size-3" />}
            {label}
        </Link>
    );
}
