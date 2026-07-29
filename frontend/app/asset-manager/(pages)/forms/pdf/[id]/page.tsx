import PdfViewerPage from '../../components/PdfViewerPage';

export default async function PdfPage({ params }: { params: Promise<{id: string}> }) {
  const { id }: { id: string } = await params;
  return <PdfViewerPage id={id} />
}