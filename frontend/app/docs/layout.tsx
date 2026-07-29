import Head from 'next/head';

export default function Layout({
    children,
    pageTitle = 'Documentation',  // Default page title (can be overridden by prop)
}: {
    children: React.ReactNode;
    pageTitle?: string;  // Optional page title prop to customize title for each page
}) {
    return (
        <>
            <Head>
                <title>OPENIT SUITE - {pageTitle}</title>
                <meta name="description" content={`OPENIT SUITE - ${pageTitle}`} />
            </Head>
            <main>{children}</main>
        </>
    );
}
