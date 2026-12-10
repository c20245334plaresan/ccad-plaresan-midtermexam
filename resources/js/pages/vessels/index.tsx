import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';

type Vessel = {
    id: number;
    vessel_imo_number: string;
    vessel_name: string;
    flag_country: string;
    vessel_gt: number;
    vessel_dockings_count: number;
};

type Paginator<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    links: { url: string | null; label: string; active: boolean }[];
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Vessels', href: '/vessels' },
];

export default function VesselsIndex({ vessels }: { vessels: Paginator<Vessel> }) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Vessels" />
            <main className="space-y-6 p-4 md:p-7">
                <header>
                    <h1 className="text-2xl font-semibold">Vessels</h1>
                    <p className="mt-1 text-sm text-muted-foreground">Registered vessels and their docking history.</p>
                </header>

                <section className="overflow-x-auto rounded-lg border bg-background">
                    <table className="w-full min-w-[720px] text-left text-sm">
                        <thead className="border-b bg-muted/50 text-xs uppercase text-muted-foreground">
                            <tr>
                                <th className="px-4 py-3">Vessel</th>
                                <th className="px-4 py-3">IMO number</th>
                                <th className="px-4 py-3">Flag country</th>
                                <th className="px-4 py-3 text-right">Gross tonnage</th>
                                <th className="px-4 py-3 text-right">Dockings</th>
                                <th className="px-4 py-3">History</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {vessels.data.map((vessel) => (
                                <tr key={vessel.id}>
                                    <td className="px-4 py-3 font-medium">{vessel.vessel_name}</td>
                                    <td className="px-4 py-3">IMO {vessel.vessel_imo_number}</td>
                                    <td className="px-4 py-3">{vessel.flag_country}</td>
                                    <td className="px-4 py-3 text-right tabular-nums">{vessel.vessel_gt.toLocaleString()}</td>
                                    <td className="px-4 py-3 text-right tabular-nums">{vessel.vessel_dockings_count}</td>
                                    <td className="px-4 py-3">
                                        <Link
                                            href={`/vessel-dockings?vessel_id=${vessel.id}`}
                                            className="font-medium text-teal-800 hover:underline"
                                        >
                                            View dockings
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {!vessels.data.length && (
                        <p className="p-8 text-center text-sm text-muted-foreground">No vessels have been registered.</p>
                    )}
                </section>

                <nav className="flex flex-wrap items-center justify-between gap-3 text-sm" aria-label="Pagination">
                    <span className="text-muted-foreground">
                        Page {vessels.current_page} of {vessels.last_page}
                    </span>
                    <div className="flex gap-1">
                        {vessels.links.map((link, index) =>
                            link.url ? (
                                <Link
                                    key={index}
                                    href={link.url}
                                    preserveScroll
                                    className={`rounded border px-3 py-1.5 ${link.active ? 'bg-teal-800 text-white' : 'hover:bg-muted'}`}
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
